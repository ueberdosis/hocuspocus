import crypto from "node:crypto";
import { SkipFurtherHooksError } from "@hocuspocus/common";
import type {
	afterLoadDocumentPayload,
	afterStoreDocumentPayload,
	afterUnloadDocumentPayload,
	beforeBroadcastStatelessPayload,
	beforeUnloadDocumentPayload,
	Document,
	Extension,
	Hocuspocus,
	onAwarenessUpdatePayload,
	onChangePayload,
	onConfigurePayload,
	onLoadDocumentPayload,
	onStoreDocumentPayload,
	RedisTransactionOrigin,
} from "@hocuspocus/server";
import {
	IncomingMessage,
	isTransactionOrigin,
	MessageReceiver,
	MessageType,
	OutgoingMessage,
} from "@hocuspocus/server";
import {
	ExecutionError,
	type ExecutionResult,
	type Lock,
	Redlock,
	ResourceLockedError,
} from "@sesamecare-oss/redlock";
import type {
	Cluster,
	ClusterNode,
	ClusterOptions,
	RedisOptions,
} from "ioredis";
import RedisClient from "ioredis";
import type { Awareness } from "y-protocols/awareness";
import { messageYjsSyncStep2, messageYjsUpdate } from "y-protocols/sync";
export type RedisInstance = RedisClient | Cluster;
export interface Configuration {
	/**
	 * Redis port
	 */
	port: number;
	/**
	 * Redis host
	 */
	host: string;
	/**
	 * Redis Cluster
	 */
	nodes?: ClusterNode[];
	/**
	 * Duplicate from an existed Redis instance
	 */
	redis?: RedisInstance;
	/**
	 * Redis instance creator
	 */
	createClient?: () => RedisInstance;
	/**
	 * Options passed directly to Redis constructor
	 *
	 * https://github.com/luin/ioredis/blob/master/API.md#new-redisport-host-options
	 */
	options?: ClusterOptions | RedisOptions;
	/**
	 * An unique instance name, required to filter messages in Redis.
	 * If none is provided an unique id is generated.
	 */
	identifier: string;
	/**
	 * Namespace for Redis keys, if none is provided 'hocuspocus' is used
	 */
	prefix: string;
	/**
	 * The maximum time for the Redis lock in ms (in case it can’t be released).
	 *
	 * Set to `0` to store without taking the lock, for persistence that cannot
	 * conflict across instances (e.g. appending updates instead of overwriting
	 * the document state). A store is then never skipped because another
	 * instance is storing the same document.
	 */
	lockTimeout: number;
	/**
	 * A delay before onDisconnect is executed. This allows last minute updates'
	 * sync messages to be received by the subscription before it's closed.
	 *
	 * The delay is skipped when no other instance is subscribed to the
	 * document, as there is nobody left to sync with. With Redis Cluster the
	 * delay always applies: a node only counts its own subscribers, so peers
	 * subscribed through other nodes cannot be ruled out.
	 */
	disconnectDelay: number;
	/**
	 * The delay `afterStoreDocument` waits after storing a change made on this
	 * instance (e.g. through a `DirectConnection`), so other instances can sync
	 * before it continues. Defaults to `disconnectDelay`.
	 *
	 * Set it to `0` to remove this wait from direct-connection writes while
	 * keeping `disconnectDelay` as the grace period before a document unloads.
	 * Like `disconnectDelay`, the wait is skipped when no other instance is
	 * subscribed to the document.
	 */
	storeDelay?: number;
	/**
	 * The maximum time (in ms) `afterLoadDocument` waits for another instance to
	 * send its state when loading a document that is already open elsewhere.
	 *
	 * When a document is loaded on this instance while another instance already
	 * has it open (and possibly modified in memory, not yet persisted), we
	 * publish a SyncStep1 and block the load until the peer replies with its
	 * state (SyncStep2) — or this timeout elapses. This guarantees that callers
	 * (most importantly a `DirectConnection`) observe the latest collaborative
	 * state instead of just what was loaded from storage.
	 *
	 * If no other instance is subscribed to the document, the wait is skipped
	 * entirely, so a cold/lone load is not delayed.
	 *
	 * Set to `0` to disable the wait and restore the legacy fire-and-forget
	 * behavior.
	 */
	awaitInitialSyncTimeout: number;
}

/**
 * Publishes for one document, accumulated over a single event loop turn.
 *
 * The two kinds are independent, not alternatives: a turn can carry a sync step,
 * an awareness update, or both, and each is sent on its own.
 */
type PendingPublish = {
	document: Document;

	/** A SyncStep1 is pending. A flag, not a count: state vectors are idempotent. */
	syncStepPending: boolean;

	/** Clients whose awareness changed this turn; empty when none did. */
	awarenessClients: Set<number>;

	/** Set alongside `awarenessClients`; the awareness they belong to. */
	awareness?: Awareness;

	cancel: () => void;
};

export class Redis implements Extension {
	/**
	 * Make sure to give that extension a higher priority, so
	 * the `onStoreDocument` hook is able to intercept the chain,
	 * before documents are stored to the database.
	 */
	priority = 1000;

	configuration: Configuration = {
		port: 6379,
		host: "127.0.0.1",
		prefix: "hocuspocus",
		identifier: `host-${crypto.randomUUID()}`,
		lockTimeout: 1000,
		disconnectDelay: 1000,
		awaitInitialSyncTimeout: 1000,
	};

	redisTransactionOrigin: RedisTransactionOrigin = {
		source: "redis",
	};

	pub: RedisInstance;

	sub: RedisInstance;

	instance!: Hocuspocus;

	redlock: Redlock;

	locks = new Map<string, { lock: Lock; release?: Promise<ExecutionResult> }>();

	messagePrefix: Buffer;

	/**
	 * Resolves once this instance is subscribed to its own reply channel.
	 * Awaited (via `awaitReplySubscription`) before a document announces itself,
	 * so a peer's reply can never arrive on a channel we are not listening to yet.
	 * See `awaitReplySubscription` for what happens if the subscribe rejects.
	 */
	private replySubscription: Promise<void>;

	private pendingAfterStoreDocumentResolves = new Map<
		string,
		{ timeout: NodeJS.Timeout; resolve: () => void }
	>();

	/**
	 * Documents this instance has loaded and subscribed to, keyed by name.
	 *
	 * This mirrors `instance.documents` but is populated at the very start of
	 * `afterLoadDocument` — i.e. *before* Hocuspocus registers the document in
	 * `instance.documents` (which only happens once loading, including this
	 * hook, has fully resolved). That early registration is what lets
	 * `handleIncomingMessage` apply a peer's SyncStep2 reply while we are still
	 * blocking the load on it.
	 */
	private documents = new Map<string, Document>();

	/**
	 * Resolvers for in-flight `afterLoadDocument` waits, keyed by document name.
	 * Invoked by `handleIncomingMessage` as soon as a peer's state arrives.
	 */
	private pendingInitialSyncResolves = new Map<string, () => void>();

	/**
	 * Publishes coalesced into the current event loop turn, keyed by document
	 * name. See `schedulePublish`.
	 */
	private pendingPublishes = new Map<string, PendingPublish>();

	/**
	 * Bumped on every reconnect and on destroy. A resync that finds a newer
	 * generation stops: the connection it subscribed on is gone, and the newer
	 * one resyncs itself.
	 */
	private resyncGeneration = 0;

	/**
	 * Ends the backoff wait of a retrying resync right away, so a newer
	 * generation or `onDestroy` does not leave a pending timer behind.
	 */
	private cancelResyncRetry?: () => void;

	public constructor(configuration: Partial<Configuration>) {
		this.configuration = {
			...this.configuration,
			...configuration,
		};

		// Create Redis instance
		const { port, host, options, nodes, redis, createClient } =
			this.configuration;

		if (typeof createClient === "function") {
			this.pub = createClient();
			this.sub = createClient();
		} else if (redis) {
			this.pub = redis.duplicate();
			this.sub = redis.duplicate();
		} else if (nodes && nodes.length > 0) {
			this.pub = new RedisClient.Cluster(nodes, options);
			this.sub = new RedisClient.Cluster(nodes, options);
		} else {
			this.pub = new RedisClient(port, host, options ?? {});
			this.sub = new RedisClient(port, host, options ?? {});
		}

		this.sub.on("messageBuffer", this.handleIncomingMessage);

		// ioredis reconnects on its own, but Redis pub/sub keeps no backlog:
		// whatever was published while a client was disconnected is gone for
		// good. Once a client is back, exchange state for every loaded document.
		this.resyncOnReconnect(this.pub);
		this.resyncOnReconnect(this.sub);

		this.redlock = new Redlock([this.pub], {
			retryCount: 0,
		});

		const identifierBuffer = Buffer.from(
			this.configuration.identifier,
			"utf-8",
		);
		this.messagePrefix = Buffer.concat([
			Buffer.from([identifierBuffer.length]),
			identifierBuffer,
		]);

		// Subscribed once for the lifetime of the extension rather than per
		// document: `handleIncomingMessage` resolves the document from the message
		// payload, so a single channel per instance receives every reply addressed
		// to us. Started here instead of in `onConfigure` because the server does
		// not await that hook; `afterLoadDocument` awaits this promise, so no
		// reply can be missed while the subscription is still pending. See
		// `awaitReplySubscription` for retry behavior if this initial subscribe
		// rejects (e.g. Redis unreachable at construct time).
		this.replySubscription = this.subscribeToReplyChannel();
	}

	async onConfigure({ instance }: onConfigurePayload) {
		this.instance = instance;
	}

	private getKey(documentName: string) {
		return `${this.configuration.prefix}:${documentName}`;
	}

	private pubKey(documentName: string) {
		return this.getKey(documentName);
	}

	private subKey(documentName: string) {
		return this.getKey(documentName);
	}

	private lockKey(documentName: string) {
		return `${this.getKey(documentName)}:lock`;
	}

	/**
	 * The channel an instance receives replies to its own requests on.
	 *
	 * Separated from the prefix by `#` rather than `:`, so it can never collide
	 * with the document channel of a document that happens to be named
	 * `reply:<identifier>`.
	 */
	private replyKey(identifier: string) {
		return `${this.configuration.prefix}#reply:${identifier}`;
	}

	/**
	 * Subscribe the sub client to this instance's reply channel.
	 *
	 * The catch on the returned promise keeps a reject from being reported as
	 * an unhandled rejection when no document is ever loaded (or while a load
	 * has not yet awaited it). Callers that need the outcome still `await` and
	 * observe the error.
	 */
	private subscribeToReplyChannel(): Promise<void> {
		const subscription = new Promise<void>((resolve, reject) => {
			this.sub.subscribe(
				this.replyKey(this.configuration.identifier),
				(error: any) => {
					if (error) {
						reject(error);
						return;
					}

					resolve();
				},
			);
		});

		subscription.catch(() => {});

		return subscription;
	}

	/**
	 * Await the reply-channel subscription, retrying if a previous attempt
	 * rejected (e.g. Redis was down at construct time and SUBSCRIBE failed
	 * after maxRetriesPerRequest). Concurrent callers share one in-flight
	 * retry by replacing `replySubscription` only while it still points at
	 * the rejected promise.
	 */
	private async awaitReplySubscription(): Promise<void> {
		const current = this.replySubscription;

		try {
			await current;
		} catch {
			// Capture before await so concurrent afterLoadDocument callers that
			// hit the same rejection share one retry instead of each starting a
			// fresh SUBSCRIBE.
			if (this.replySubscription === current) {
				this.replySubscription = this.subscribeToReplyChannel();
			}

			await this.replySubscription;
		}
	}

	/**
	 * Resync whenever the client is ready again after a reconnect. The first
	 * `ready` is the initial connection, which `afterLoadDocument` covers.
	 *
	 * With Redis Cluster, ioredis replaces the dedicated subscriber connection
	 * internally and emits no public event for it, so only reconnects of the
	 * cluster client itself are covered there.
	 */
	private resyncOnReconnect(client: {
		status: string;
		on(event: "ready", listener: () => void): unknown;
	}) {
		let connectedBefore = client.status === "ready";

		client.on("ready", () => {
			if (connectedBefore) {
				this.resyncAfterReconnect();
			}
			connectedBefore = true;
		});
	}

	private subscribeToDocument(documentName: string): Promise<void> {
		return new Promise<void>((resolve, reject) => {
			this.sub.subscribe(this.subKey(documentName), (error: any) => {
				if (error) {
					reject(error);
					return;
				}

				resolve();
			});
		});
	}

	/**
	 * Catch up on everything published while a Redis client was disconnected.
	 *
	 * A command can also fail while the connection stays up (e.g. with
	 * `commandTimeout` or a channel the ACL denies), and then no further `ready`
	 * follows. So whatever failed is retried with backoff for as long as this
	 * generation is current and both clients are ready; after a disconnect the
	 * next `ready` starts a new generation instead. Documents are independent:
	 * one that keeps failing does not hold back the others.
	 */
	private async resyncAfterReconnect() {
		const generation = ++this.resyncGeneration;
		this.cancelResyncRetry?.();

		// Checked after a failure and again after the backoff, since a client can
		// disconnect while we wait.
		const shouldRetry = () =>
			generation === this.resyncGeneration &&
			this.pub.status === "ready" &&
			this.sub.status === "ready";

		let replySubscribed = false;
		let pending = new Set(this.documents.keys());

		for (let attempt = 0; ; attempt++) {
			let errors: unknown[];

			try {
				// Replies to every SyncStep1 below arrive on the reply channel.
				if (!replySubscribed) {
					this.replySubscription = this.subscribeToReplyChannel();
					await this.replySubscription;
					replySubscribed = true;
				}

				const failed = await this.resyncDocuments(generation, pending);

				if (failed.size === 0) {
					return;
				}

				pending = new Set(failed.keys());
				errors = Array.from(failed.values());
			} catch (error) {
				errors = [error];
			}

			if (!shouldRetry()) {
				return;
			}

			for (const error of errors) {
				console.error(error);
			}

			await new Promise<void>((resolve) => {
				const timer = setTimeout(resolve, Math.min(100 * 2 ** attempt, 5000));
				// Calling a stale canceller later is harmless: the timer has fired
				// and the promise is settled.
				this.cancelResyncRetry = () => {
					clearTimeout(timer);
					resolve();
				};
			});

			if (!shouldRetry()) {
				return;
			}
		}
	}

	/**
	 * Exchange state for each of the given documents that is still loaded, and
	 * return the ones that failed, with their errors.
	 *
	 * ioredis emits `ready` before Redis has acknowledged its automatic
	 * re-SUBSCRIBE, and our SyncStep1 goes out on the other client, so the
	 * replies could arrive before we listen again. Subscribing once more with a
	 * callback is the barrier: a document's state exchange starts only after
	 * Redis has confirmed its channel on this connection.
	 */
	private async resyncDocuments(
		generation: number,
		documentNames: Set<string>,
	): Promise<Map<string, unknown>> {
		const failed = new Map<string, unknown>();

		await Promise.all(
			Array.from(documentNames, async (documentName) => {
				try {
					if (!this.documents.has(documentName)) {
						return;
					}

					await this.subscribeToDocument(documentName);

					// Unloaded while we were subscribing: undo, so the channel does
					// not outlive the document.
					const document = this.documents.get(documentName);
					if (!document) {
						this.sub.unsubscribe(this.subKey(documentName), () => {});
						return;
					}

					// A newer reconnect happened meanwhile and runs its own resync.
					if (generation !== this.resyncGeneration) {
						return;
					}

					const messages = [
						// Peers answer with what we missed, followed by their own
						// SyncStep1, which we answer with what they missed.
						this.publishFirstSyncStep(documentName, document),
						// Peers answer with their awareness states...
						this.requestAwarenessFromOtherInstances(documentName),
					];

					// ...and learn ours.
					if (document.awareness.getStates().size > 0) {
						const message = new OutgoingMessage(
							documentName,
						).createAwarenessUpdateMessage(document.awareness);

						messages.push(
							this.pub.publish(
								this.pubKey(documentName),
								this.encodeMessage(message.toUint8Array()),
							),
						);
					}

					await Promise.all(messages);
				} catch (error) {
					failed.set(documentName, error);
				}
			}),
		);

		return failed;
	}

	private encodeMessage(message: Uint8Array) {
		return Buffer.concat([this.messagePrefix, Buffer.from(message)]);
	}

	private decodeMessage(buffer: Buffer): [identifier: string, message: Buffer] {
		const identifierLength = buffer[0];
		const identifier = buffer.toString("utf-8", 1, identifierLength + 1);

		return [identifier, buffer.slice(identifierLength + 1)];
	}

	/**
	 * Subscribe to the document's channel before the document is read from
	 * storage. This extension's priority runs it ahead of persistence extensions.
	 *
	 * An instance that skips `disconnectDelay` checks for other subscribers only
	 * after its store has finished. So either it sees us and waits for us to
	 * sync, or we subscribed after its store, and the storage read that follows
	 * already contains its changes. Subscribing after the read would leave a
	 * window in which neither happens and the change never reaches us.
	 */
	async onLoadDocument({ documentName, document }: onLoadDocumentPayload) {
		// Track the document locally right away so `handleIncomingMessage` can
		// apply inbound messages to it even before Hocuspocus has finished
		// loading it (it only lands in `instance.documents` once loading is
		// done). Yjs merges what arrives now with the state read from storage.
		this.documents.set(documentName, document);

		// The server destroys the document when it is unloaded, and also when a
		// later onLoadDocument hook fails, in which case afterUnloadDocument does
		// not run.
		document.on("destroy", () => {
			this.releaseDocument(documentName, document);
		});

		try {
			// Replies to the SyncStep1 we publish in afterLoadDocument are addressed
			// to this instance's reply channel, so that subscription has to be live
			// first. Retries if an earlier SUBSCRIBE rejected while Redis was down.
			await this.awaitReplySubscription();

			await this.subscribeToDocument(documentName);
		} catch (error) {
			this.releaseDocument(documentName, document);
			throw error;
		}
	}

	/**
	 * Once the document is loaded, exchange state with other instances.
	 */
	public async afterLoadDocument({
		documentName,
		document,
	}: afterLoadDocumentPayload) {
		try {
			await this.syncInitialStateFromPeers(documentName, document);
		} catch (error) {
			this.releaseDocument(documentName, document);
			throw error;
		}
	}

	/**
	 * Stop tracking a document and unsubscribe from its channel, unless a newer
	 * load of the same name has replaced it in the meantime.
	 */
	private releaseDocument(documentName: string, document: Document) {
		if (this.documents.get(documentName) !== document) {
			return;
		}

		this.resolveInitialSync(documentName);
		this.documents.delete(documentName);
		this.cancelPendingPublish(documentName);
		this.sub.unsubscribe(this.subKey(documentName), (error: any) => {
			if (error) {
				console.error(error);
			}
		});
	}

	/**
	 * Announce our state to other instances and — when another instance already
	 * has this document open — block until it has sent us its state (or the
	 * configured timeout elapses). See {@link Configuration.awaitInitialSyncTimeout}.
	 */
	private async syncInitialStateFromPeers(
		documentName: string,
		document: Document,
	) {
		const timeout = this.configuration.awaitInitialSyncTimeout;

		const waitForPeers =
			timeout > 0 && (await this.hasOtherSubscribers(documentName));

		// Announce our state and request awareness. Awaited so a Redis publish
		// failure surfaces as a load error instead of an unhandled rejection.
		await Promise.all([
			this.publishFirstSyncStep(documentName, document),
			this.requestAwarenessFromOtherInstances(documentName),
		]);

		// Skip the wait when it's disabled or nobody else has the document open:
		// there is no peer to sync from, so blocking would only add latency.
		if (!waitForPeers) {
			return;
		}

		// A peer has the document open. Block until it replies with its state
		// (a SyncStep2/Update applied via handleIncomingMessage resolves this) or
		// the timeout elapses. The reply cannot arrive before the SyncStep1 we
		// just published is delivered, so registering the resolver now — right
		// after the awaited publish, before yielding to the event loop — cannot
		// miss it.
		await new Promise<void>((resolve) => {
			const timer = setTimeout(() => {
				this.pendingInitialSyncResolves.delete(documentName);
				resolve();
			}, timeout);

			this.pendingInitialSyncResolves.set(documentName, () => {
				clearTimeout(timer);
				this.pendingInitialSyncResolves.delete(documentName);
				resolve();
			});
		});
	}

	/**
	 * Whether another instance is currently subscribed to a document's channel.
	 * We are subscribed ourselves, so a subscriber count greater than one means
	 * at least one peer has the document open.
	 */
	private async hasOtherSubscribers(documentName: string): Promise<boolean> {
		try {
			const result = (await this.pub.pubsub(
				"NUMSUB",
				this.subKey(documentName),
			)) as [string, number | string];
			return Number(result?.[1] ?? 0) > 1;
		} catch {
			// NUMSUB may be unavailable in some setups (e.g. certain clusters).
			// Assume peers might exist so correctness is preserved; the timeout
			// still bounds the wait.
			return true;
		}
	}

	/**
	 * Whether `disconnectDelay` can be skipped for a document. `PUBSUB NUMSUB`
	 * only counts the subscribers of the node it runs on, so with Redis Cluster
	 * a count of one does not rule out peers on other nodes. While our own
	 * subscriber is disconnected, it is missing from the count, so a count of
	 * one can be a peer. Without a ready publisher, the query would only wait
	 * in the offline queue.
	 */
	private async canSkipDisconnectDelay(documentName: string) {
		return (
			!this.pub.isCluster &&
			this.pub.status === "ready" &&
			this.sub.status === "ready" &&
			!(await this.hasOtherSubscribers(documentName))
		);
	}

	/**
	 * Resolve a pending `afterLoadDocument` wait once a peer's state has been
	 * applied.
	 */
	private resolveInitialSync(documentName: string) {
		this.pendingInitialSyncResolves.get(documentName)?.();
	}

	/**
	 * Peek whether a message carries another instance's document state
	 * (SyncStep2 or Update) without consuming the decoder. A SyncStep1 only
	 * *requests* state, so it must not release an initial-sync wait.
	 *
	 * Carrying state is necessary but not sufficient to release that wait: the
	 * state also has to have been computed for *our* state vector, which is what
	 * arriving on our reply channel means. See `handleIncomingMessage`.
	 */
	private messageCarriesPeerState(message: IncomingMessage): boolean {
		const { pos } = message.decoder;
		try {
			const type = message.readVarUint();
			if (type !== MessageType.Sync && type !== MessageType.SyncReply) {
				return false;
			}
			const syncType = message.readVarUint();
			return syncType === messageYjsSyncStep2 || syncType === messageYjsUpdate;
		} catch {
			return false;
		} finally {
			message.decoder.pos = pos;
		}
	}

	/**
	 * Coalesce this document's Redis publishes into the current event loop turn.
	 *
	 * Both publishers are per-change and neither is covered by the server's
	 * `flushDelay` batching: `onChange` runs synchronously by design (it also
	 * drives the store hooks) and `onAwarenessUpdate` is dispatched from a raw
	 * awareness listener rather than from `Document`'s batched broadcast. Left
	 * uncoalesced, a document with many writing clients publishes one SyncStep1
	 * per change and every peer answers each one with a full
	 * `encodeStateAsUpdate` diff — which is O(document), so this costs far more
	 * per change than the WebSocket fan-out ever did.
	 *
	 * Collapsing is lossless. A SyncStep1 carries the document's *current* state
	 * vector, so the last one of a turn is a superset of the ones it replaces
	 * and a peer's reply to it covers every skipped change. Awareness collapses
	 * to the latest state of each changed client, exactly as `Document` does for
	 * its own fan-out.
	 */
	private schedulePublish(
		documentName: string,
		document: Document,
	): PendingPublish {
		const existing = this.pendingPublishes.get(documentName);

		if (existing) {
			if (existing.document === document) {
				return existing;
			}

			// The document was reloaded under the same name. `afterUnloadDocument`
			// returns early on a fast reconnect, so it cannot be relied on to have
			// cleared this. Whatever is buffered describes the previous instance —
			// its state vector and its awareness — so drop it rather than publish
			// it on behalf of the new one.
			existing.cancel();
			this.pendingPublishes.delete(documentName);
		}

		const handle = setImmediate(() => {
			this.flushPublish(documentName).catch((error) => {
				console.error(
					`Redis: failed to publish for document "${documentName}"`,
					error,
				);
			});
		});

		const pending: PendingPublish = {
			document,
			syncStepPending: false,
			awarenessClients: new Set<number>(),
			cancel: () => clearImmediate(handle),
		};

		this.pendingPublishes.set(documentName, pending);

		return pending;
	}

	private cancelPendingPublish(documentName: string) {
		const pending = this.pendingPublishes.get(documentName);

		if (pending) {
			pending.cancel();
			this.pendingPublishes.delete(documentName);
		}
	}

	/**
	 * Send everything accumulated for this document in the current turn.
	 */
	private async flushPublish(documentName: string) {
		const pending = this.pendingPublishes.get(documentName);

		if (!pending) {
			return;
		}

		this.pendingPublishes.delete(documentName);

		// Both are issued before anything is awaited, so a failing sync step
		// cannot swallow the awareness update — the entry is already dropped from
		// the map at this point, and those clients would never be retried.
		const publishes: Array<Promise<unknown>> = [];

		if (pending.syncStepPending) {
			publishes.push(this.publishFirstSyncStep(documentName, pending.document));
		}

		// Skip only once the document is destroyed. Checking the connection count
		// here would drop the awareness removal of the last connection (#1173).
		if (
			pending.awarenessClients.size > 0 &&
			pending.awareness &&
			!pending.document.isDestroyed
		) {
			const message = new OutgoingMessage(
				documentName,
			).createAwarenessUpdateMessage(
				pending.awareness,
				Array.from(pending.awarenessClients),
			);

			publishes.push(
				this.pub.publish(
					this.pubKey(documentName),
					this.encodeMessage(message.toUint8Array()),
				),
			);
		}

		await Promise.all(publishes);
	}

	/**
	 * Publish the first sync step through Redis.
	 */
	private async publishFirstSyncStep(documentName: string, document: Document) {
		const syncMessage = new OutgoingMessage(documentName)
			.createSyncMessage()
			.writeFirstSyncStepFor(document);

		return this.pub.publish(
			this.pubKey(documentName),
			this.encodeMessage(syncMessage.toUint8Array()),
		);
	}

	/**
	 * Let’s ask Redis who is connected already.
	 */
	private async requestAwarenessFromOtherInstances(documentName: string) {
		const awarenessMessage = new OutgoingMessage(
			documentName,
		).writeQueryAwareness();

		return this.pub.publish(
			this.pubKey(documentName),
			this.encodeMessage(awarenessMessage.toUint8Array()),
		);
	}

	/**
	 * Before the document is stored, make sure to set a lock in Redis.
	 * That’s meant to avoid conflicts with other instances trying to store the document.
	 */
	async onStoreDocument({ documentName }: onStoreDocumentPayload) {
		// Attempt to acquire a lock and read lastReceivedTimestamp from Redis,
		// to avoid conflict with other instances storing the same document.
		const resource = this.lockKey(documentName);
		const ttl = this.configuration.lockTimeout;

		if (ttl <= 0) {
			return;
		}

		try {
			const lock = await this.redlock.acquire([resource], ttl);
			const oldLock = this.locks.get(resource);
			if (oldLock?.release) {
				await oldLock.release;
			}
			this.locks.set(resource, { lock });
		} catch (error: any) {
			//based on: https://github.com/sesamecare/redlock/blob/508e00dcd1e4d2bc6373ce455f4fe847e98a9aab/src/index.ts#L347-L349
			if (
				error instanceof ExecutionError &&
				error.message ===
					"The operation was unable to achieve a quorum during its retry window."
			) {
				const attempts = await Promise.all(error.attempts);
				const errors = attempts.flatMap((attempt) => [
					...attempt.votesAgainst.values(),
				]);
				if (errors.some((cause) => cause instanceof ResourceLockedError)) {
					throw new SkipFurtherHooksError(
						"Another instance is already storing this document",
					);
				}
				// Only bypass the lock when Redis is disconnected, not on command errors.
				if (errors.length > 0 && this.pub.status !== "ready") {
					console.warn(
						`Redis is unavailable for "${documentName}", storing anyway:`,
						error.message,
					);
					return;
				}
			}
			//unexpected error
			console.error("unexpected error:", error);
			throw error;
		}
	}

	/**
	 * Release the Redis lock, so other instances can store documents.
	 */
	async afterStoreDocument({
		documentName,
		lastTransactionOrigin,
	}: afterStoreDocumentPayload) {
		const lockKey = this.lockKey(documentName);
		const lock = this.locks.get(lockKey);
		if (lock) {
			try {
				// Always try to unlock and clean up the lock
				lock.release = lock.lock.release();
				await lock.release;
			} catch {
				// Lock will expire on its own after timeout
			} finally {
				this.locks.delete(lockKey);
			}
		}

		// if the change was initiated by a directConnection (or otherwise local source), we need to delay this hook to make sure sync can finish first.
		// for provider connections, this usually happens in the onDisconnect hook
		if (
			isTransactionOrigin(lastTransactionOrigin) &&
			lastTransactionOrigin.source === "local"
		) {
			const pending = this.pendingAfterStoreDocumentResolves.get(documentName);

			if (pending) {
				clearTimeout(pending.timeout);
				pending.resolve();
				this.pendingAfterStoreDocumentResolves.delete(documentName);
			}

			const delay =
				this.configuration.storeDelay ?? this.configuration.disconnectDelay;

			if (delay <= 0) {
				return;
			}

			let resolveFunction: () => void = () => {};
			const delayedPromise = new Promise<void>((resolve) => {
				resolveFunction = resolve;
			});

			const timeout = setTimeout(() => {
				this.pendingAfterStoreDocumentResolves.delete(documentName);
				resolveFunction();
			}, delay);

			this.pendingAfterStoreDocumentResolves.set(documentName, {
				timeout,
				resolve: resolveFunction,
			});

			// The delay only gives other instances time to sync with us before we
			// unsubscribe; without any, it would only add latency. The check runs
			// alongside the delay, so a slow Redis cannot make the wait longer.
			this.canSkipDisconnectDelay(documentName).then((skip) => {
				if (!skip) {
					return;
				}

				clearTimeout(timeout);
				if (
					this.pendingAfterStoreDocumentResolves.get(documentName)?.timeout ===
					timeout
				) {
					this.pendingAfterStoreDocumentResolves.delete(documentName);
				}
				resolveFunction();
			});

			await delayedPromise;
		}
	}

	/**
	 * Handle awareness update messages received directly by this Hocuspocus instance.
	 */
	async onAwarenessUpdate({
		documentName,
		awareness,
		added,
		updated,
		removed,
		document,
	}: onAwarenessUpdatePayload) {
		// Still publish after the last connection closed, so its awareness
		// removal reaches other instances (#1173). Only skip destroyed documents.
		if (!document || document.isDestroyed) {
			return;
		}

		const pending = this.schedulePublish(documentName, document);

		pending.awareness = awareness;

		for (const clientId of added.concat(updated, removed)) {
			pending.awarenessClients.add(clientId);
		}
	}

	/**
	 * Handle incoming messages published on subscribed document channels.
	 * Note that this will also include messages from ourselves as it is not possible
	 * in Redis to filter these.
	 */
	private handleIncomingMessage = async (channel: Buffer, data: Buffer) => {
		const [identifier, messageBuffer] = this.decodeMessage(data);

		if (identifier === this.configuration.identifier) {
			return;
		}

		const message = new IncomingMessage(messageBuffer);
		const documentName = message.readVarString();
		message.writeVarString(documentName);

		// Prefer the extension-local map: it also contains documents that are
		// still loading (not yet in `instance.documents`), which is exactly when
		// a blocking `afterLoadDocument` needs to receive the peer's reply.
		const document =
			this.documents.get(documentName) ??
			this.instance.documents.get(documentName);

		if (!document) {
			return;
		}

		const carriesPeerState = this.messageCarriesPeerState(message);

		// A document that is still loading takes in state, but does not answer
		// requests yet: until storage has been read, its reply would be
		// incomplete, and it would end the requester's initial-sync wait before
		// an instance with the full state has replied.
		if (document.isLoading && !carriesPeerState) {
			return;
		}

		// State that reached us on our own reply channel was computed for our
		// state vector; state overheard anywhere else was computed for somebody
		// else and says nothing about whether we have caught up.
		const addressedToUs =
			channel.toString("utf-8") ===
			this.replyKey(this.configuration.identifier);

		const receiver = new MessageReceiver(message, this.redisTransactionOrigin);
		await receiver.apply(document, undefined, (reply) => {
			// Replies go to the requester alone, never to the document channel.
			// A SyncStep2 is `encodeStateAsUpdate(document, requesterStateVector)`:
			// the structs that one requester is missing plus the *entire* delete
			// set. An instance whose state is behind the requester's applies those
			// deletes without receiving the structs that replaced the deleted
			// content, leaving it with a document that never existed — which it
			// then broadcasts to its own clients and can persist (#1151).
			return this.pub.publish(
				this.replyKey(identifier),
				this.encodeMessage(reply),
			);
		});

		// A peer answered our SyncStep1 with its state — the document has now
		// caught up, so any blocking initial-sync wait can be released.
		if (carriesPeerState && addressedToUs) {
			this.resolveInitialSync(documentName);
		}
	};

	/**
	 * if the ydoc changed, we'll need to inform other Hocuspocus servers about it.
	 */
	public async onChange(data: onChangePayload): Promise<any> {
		if (
			isTransactionOrigin(data.transactionOrigin) &&
			data.transactionOrigin.source === "redis"
		) {
			return;
		}

		this.schedulePublish(data.documentName, data.document).syncStepPending =
			true;
	}

	/**
	 * Delay unloading to allow syncs to finish, unless no other instance is
	 * subscribed to the document.
	 */
	async beforeUnloadDocument(data: beforeUnloadDocumentPayload) {
		return new Promise<void>((resolve) => {
			const timeout = setTimeout(() => {
				resolve();
			}, this.configuration.disconnectDelay);

			// Runs alongside the delay, so a slow Redis cannot make it longer.
			this.canSkipDisconnectDelay(data.documentName).then((skip) => {
				if (skip) {
					clearTimeout(timeout);
					resolve();
				}
			});
		});
	}

	async afterUnloadDocument(data: afterUnloadDocumentPayload) {
		if (data.instance.documents.has(data.documentName)) return; // skip unsubscribe if the document is already loaded again (maybe fast reconnect)
		// A new load of the document has already started and subscribed in
		// onLoadDocument. The unloaded document was released when it was destroyed.
		if (this.documents.has(data.documentName)) return;

		this.resolveInitialSync(data.documentName);
		this.documents.delete(data.documentName);
		// Nothing should be pending: the coalescing window is a single event loop
		// turn and `beforeUnloadDocument` already waits `disconnectDelay` to let
		// syncs with subscribed peers finish. This is a safety net so a timer
		// cannot fire against a document that is on its way out.
		this.cancelPendingPublish(data.documentName);

		this.sub.unsubscribe(this.subKey(data.documentName), (error: any) => {
			if (error) {
				console.error(error);
			}
		});
	}

	async beforeBroadcastStateless(data: beforeBroadcastStatelessPayload) {
		const message = new OutgoingMessage(
			data.documentName,
		).writeBroadcastStateless(data.payload);

		return this.pub.publish(
			this.pubKey(data.documentName),
			this.encodeMessage(message.toUint8Array()),
		);
	}

	/**
	 * Kill the Redlock connection immediately.
	 */
	async onDestroy() {
		// Stop any resync still retrying.
		this.resyncGeneration++;
		this.cancelResyncRetry?.();

		// Cancelled rather than flushed, because flushing could not achieve
		// anything: a pending publish is a SyncStep1, i.e. a state vector, which
		// only *asks* peers to reply. Our own changes reach them one round trip
		// later, when we answer the SyncStep1 they send back — and the subscriber
		// is disconnected a few lines below, so that answer would never come.
		// Durability on shutdown comes from the fact that we flush per setImmediate,
		// which runs before the delay in beforeUnloadDocument.
		for (const documentName of Array.from(this.pendingPublishes.keys())) {
			this.cancelPendingPublish(documentName);
		}

		await this.redlock.quit();
		this.pub.disconnect(false);
		this.sub.disconnect(false);
	}
}
