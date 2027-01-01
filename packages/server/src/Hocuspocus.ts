import crypto from "node:crypto";
import { awarenessStatesToArray, ResetConnection, SkipFurtherHooksError } from "@hocuspocus/common";
import { applyUpdate, Doc, encodeStateAsUpdate } from "yjs";
import meta from "../package.json" with { type: "json" };

import { ClientConnection } from "./ClientConnection.ts";
import { DirectConnection } from "./DirectConnection.ts";
import Document from "./Document.ts";
import type { Server } from "./Server.ts";
import type {
	AwarenessUpdate,
	beforeBroadcastStatelessPayload,
	Configuration,
	ConnectionConfiguration,
	HookName,
	HookPayloadByName,
	onChangePayload,
	onDisconnectPayload,
	onStoreDocumentPayload,
	WebSocketLike,
} from "./types.ts";
import { isTransactionOrigin, shouldSkipStoreHooks } from "./types.ts";
import { useDebounce } from "./util/debounce.ts";
import { getParameters } from "./util/getParameters.ts";

// The configuration's default beforeHandleAwareness, which is not a hook.
const defaultBeforeHandleAwareness = () => new Promise<void>((r) => r());

export const defaultConfiguration = {
	name: null,
	timeout: 60_000,
	debounce: 2_000,
	maxDebounce: 10_000,
	quiet: false,
	yDocOptions: {
		gc: true,
		gcFilter: () => true,
	},
	unloadImmediately: true,
	maxUnauthenticatedQueueSize: 5 * 1024 * 1024,
	maxUnauthenticatedQueueMessages: 1_000,
	maxPendingDocuments: 100,
	flushDelay: 0 as false | number,
	flushMaxBytes: 1024 * 1024,
};

export class Hocuspocus<Context = any> {
	configuration: Configuration<Context> = {
		...defaultConfiguration,
		extensions: [],
		onConfigure: () => new Promise((r) => r(null)),
		onListen: () => new Promise((r) => r(null)),
		onUpgrade: () => new Promise((r) => r(null)),
		onConnect: () => new Promise((r) => r(null)),
		connected: () => new Promise((r) => r(null)),
		beforeHandleMessage: () => new Promise((r) => r(null)),
		afterHandleMessage: () => new Promise((r) => r(null)),
		beforeHandleAwareness: defaultBeforeHandleAwareness,
		beforeSync: () => new Promise((r) => r(null)),
		beforeBroadcastStateless: () => new Promise((r) => r(null)),
		onStateless: () => new Promise((r) => r(null)),
		onChange: () => new Promise((r) => r(null)),
		onCreateDocument: () => new Promise((r) => r(null)),
		onLoadDocument: () => new Promise((r) => r(null)),
		onStoreDocument: () => new Promise((r) => r(null)),
		afterStoreDocument: () => new Promise((r) => r(null)),
		onAwarenessUpdate: () => new Promise((r) => r(null)),
		onRequest: () => new Promise((r) => r(null)),
		onDisconnect: () => new Promise((r) => r(null)),
		onDestroy: () => new Promise((r) => r(null)),
	};

	loadingDocuments: Map<string, Promise<Document>> = new Map();
	unloadingDocuments: Map<string, Promise<void>> = new Map();

	documents: Map<string, Document> = new Map();

	server?: Server;

	/**
	 * Set when the server shuts down. A document whose store fails is then
	 * unloaded instead of kept in memory, because nothing would store it again
	 * or unload it later.
	 */
	isShuttingDown = false;

	/**
	 * The payload of each document's last store, by document name, while that
	 * store has failed and no later store has succeeded.
	 */
	failedStores: Map<string, onStoreDocumentPayload> = new Map();

	debouncer = useDebounce();

	constructor(configuration?: Partial<Configuration<Context>>) {
		if (configuration) {
			this.configure(configuration);
		}
	}

	/**
	 * Configure Hocuspocus
	 */
	configure(
		configuration: Partial<Configuration<Context>>,
	): Hocuspocus<Context> {
		this.configuration = {
			...this.configuration,
			...configuration,
		};

		this.configuration.extensions.sort((a, b) => {
			const one = typeof a.priority === "undefined" ? 100 : a.priority;
			const two = typeof b.priority === "undefined" ? 100 : b.priority;

			if (one > two) {
				return -1;
			}

			if (one < two) {
				return 1;
			}

			return 0;
		});

		this.configuration.extensions.push({
			onConfigure: this.configuration.onConfigure,
			onListen: this.configuration.onListen,
			onUpgrade: this.configuration.onUpgrade,
			onConnect: this.configuration.onConnect,
			connected: this.configuration.connected,
			onAuthenticate: this.configuration.onAuthenticate,
			onTokenSync: this.configuration.onTokenSync,
			onLoadDocument: this.configuration.onLoadDocument,
			afterLoadDocument: this.configuration.afterLoadDocument,
			beforeHandleMessage: this.configuration.beforeHandleMessage,
			afterHandleMessage: this.configuration.afterHandleMessage,
			beforeHandleAwareness: this.configuration.beforeHandleAwareness,
			beforeBroadcastStateless: this.configuration.beforeBroadcastStateless,
			beforeSync: this.configuration.beforeSync,
			onStateless: this.configuration.onStateless,
			onChange: this.configuration.onChange,
			onStoreDocument: this.configuration.onStoreDocument,
			afterStoreDocument: this.configuration.afterStoreDocument,
			onAwarenessUpdate: this.configuration.onAwarenessUpdate,
			onRequest: this.configuration.onRequest,
			beforeUnloadDocument: this.configuration.beforeUnloadDocument,
			afterUnloadDocument: this.configuration.afterUnloadDocument,
			onDisconnect: this.configuration.onDisconnect,
			onDestroy: this.configuration.onDestroy,
		});

		this.hooks("onConfigure", {
			configuration: this.configuration,
			version: meta.version,
			instance: this,
		});

		return this;
	}

	/**
	 * Get the total number of active documents
	 */
	getDocumentsCount(): number {
		return this.documents.size;
	}

	/**
	 * Get the total number of active connections
	 */
	getConnectionsCount(): number {
		const uniqueSocketIds = new Set<string>();
		const totalDirectConnections = Array.from(this.documents.values()).reduce(
			(acc, document) => {
				// Accumulate unique socket IDs
				document.getConnections().forEach(({ socketId }) => {
					uniqueSocketIds.add(socketId);
				});
				// Accumulate direct connections
				return acc + document.directConnectionsCount;
			},
			0,
		);
		// Return the sum of unique socket IDs and direct connections
		return uniqueSocketIds.size + totalDirectConnections;
	}

	/**
	 * Immediately execute all pending debounced onStoreDocument calls.
	 * Useful during shutdown to ensure documents are persisted and unloaded
	 * before the server exits, even when unloadImmediately is false.
	 */
	flushPendingStores() {
		this.documents.forEach((document: Document) => {
			const debounceId = `onStoreDocument-${document.name}`;
			if (!document.isLoading && this.debouncer.isDebounced(debounceId)) {
				this.debouncer.executeNow(debounceId);
			}
		});
	}

	/**
	 * Store documents that stay in memory only because their last store
	 * failed: no connection is left and no store is scheduled, so nothing else
	 * would store or unload them.
	 */
	retryFailedStores() {
		this.failedStores.forEach((_hookPayload, documentName) => {
			this.retryFailedStore(documentName, true);
		});
	}

	/**
	 * Returns whether a store was started.
	 */
	private retryFailedStore(
		documentName: string,
		immediately: boolean,
	): boolean {
		const hookPayload = this.failedStores.get(documentName);
		const document = this.documents.get(documentName);
		if (
			!hookPayload ||
			!document ||
			this.unloadingDocuments.has(documentName) ||
			!this.shouldUnloadDocument(document)
		) {
			return false;
		}

		// The payload may come from an older instance of this name: store the registered one.
		this.storeDocumentHooks(
			document,
			{ ...hookPayload, document },
			immediately,
		);

		return true;
	}

	/**
	 * Force close one or more connections
	 */
	closeConnections(documentName?: string) {
		// Iterate through all connections for all documents
		// and invoke their close method, which is a graceful
		// disconnect wrapper around the underlying websocket.close
		this.documents.forEach((document: Document) => {
			// If a documentName was specified, bail if it doesn't match
			if (documentName && document.name !== documentName) {
				return;
			}

			document.connections.forEach((_clients, connection) => {
				connection.close(ResetConnection);
			});
		});
	}

	private destroyPromise?: Promise<void>;

	/**
	 * Shut down: close all connections, store pending changes, wait until all
	 * documents are unloaded and run the onDestroy hooks.
	 *
	 * `Server.destroy()` calls this. When you run Hocuspocus behind your own
	 * WebSocket server (e.g. Bun or Deno), stop accepting new connections first
	 * and then call this.
	 *
	 * Direct connections (`openDirectConnection()`) are not closed: call
	 * `disconnect()` on each of them first, or this waits until you do.
	 *
	 * Runs once: later calls return the same promise.
	 */
	destroy(): Promise<void> {
		// Guard against multiple shutdowns (e.g. repeated SIGINT signals).
		// Subsequent callers await the same in-flight shutdown rather than
		// re-running close hooks on already-closed resources.
		this.destroyPromise ??= this.runDestroy();

		return this.destroyPromise;
	}

	private async runDestroy(): Promise<void> {
		// From now on, a document whose store fails is unloaded, so the wait
		// below for all documents to unload can end.
		this.isShuttingDown = true;

		await new Promise<void>((resolve) => {
			try {
				this.configuration.extensions.push({
					async afterUnloadDocument({ instance }) {
						if (instance.getDocumentsCount() === 0) resolve();
					},
				});

				// Close all existing connections - this will trigger the close hook
				if (this.getDocumentsCount() === 0) resolve();

				// A document whose last store failed has no connection to close and
				// no store to flush, so store it once more before it can unload.
				this.retryFailedStores();

				this.closeConnections();

				// Flush any remaining debounced stores so documents unload
				// promptly, even when unloadImmediately is false.
				this.flushPendingStores();
			} catch (error) {
				console.error(error);
			}
		});

		await this.hooks("onDestroy", { instance: this });
	}

	/**
	 * The `handleConnection` method receives incoming WebSocket connections,
	 * runs all hooks:
	 *
	 *  - onConnect for all connections
	 *  - onAuthenticate only if required
	 *
	 * … and if nothing fails it'll fully establish the connection and
	 * load the Document then.
	 */
	handleConnection(
		incoming: WebSocket | WebSocketLike,
		request: Request,
		defaultContext: Context = {} as Context,
	): ClientConnection {
		const clientConnection = new ClientConnection(
			incoming,
			request,
			this,
			this.hooks.bind(this),
			{
				timeout: this.configuration.timeout,
				authenticationTimeout: this.configuration.authenticationTimeout,
				maxUnauthenticatedQueueSize:
					this.configuration.maxUnauthenticatedQueueSize,
				maxUnauthenticatedQueueMessages:
					this.configuration.maxUnauthenticatedQueueMessages,
				maxPendingDocuments: this.configuration.maxPendingDocuments,
			},
			defaultContext,
		);
		clientConnection.onClose(
			(document: Document, hookPayload: onDisconnectPayload) => {
				// Check if there are still no connections to the document, as these hooks
				// may take some time to resolve (e.g. database queries). If a
				// new connection were to come in during that time it would rely on the
				// document in the map that we remove now.
				if (document.getConnectionsCount() > 0) {
					return;
				}

				// If it’s the last connection, we need to make sure to store the
				// document. Use the debouncer executeNow helper, to run scheduled
				// onStoreDocument immediately and clear running timers.
				// If there is no scheduled run for this document there is no point in
				// triggering onStoreDocument hook, as everything seems to be stored already.
				// Only run this if the document has finished loading earlier (i.e. not to persist the empty
				// ydoc if the onLoadDocument hook returned an error)
				if (
					!document.isLoading &&
					this.debouncer.isDebounced(`onStoreDocument-${document.name}`)
				) {
					if (this.configuration.unloadImmediately) {
						this.debouncer.executeNow(`onStoreDocument-${document.name}`);
					}
				} else if (
					!this.retryFailedStore(
						document.name,
						this.configuration.unloadImmediately || this.isShuttingDown,
					)
				) {
					// Nothing is left to store: remove document from memory immediately.
					// After a failed store, the retry unloads it once it succeeds.
					this.unloadDocument(document);
				}
			},
		);

		return clientConnection;
	}

	/**
	 * Handle update of the given document
	 *
	 * "connection" is not necessarily type "Connection", it's the Yjs "origin" (which is "Connection" if
	 * the update is incoming from the provider, but can be anything if the updates is originated from an extension.
	 */
	private handleDocumentUpdate(
		document: Document,
		origin: unknown,
		update: Uint8Array,
	) {
		const connection =
			isTransactionOrigin(origin) && origin.source === "connection"
				? origin.connection
				: undefined;
		const request = connection?.request;
		const context = isTransactionOrigin(origin)
			? origin.source === "connection"
				? origin.connection.context
				: origin.source === "local"
					? (origin.context ?? {})
					: {}
			: {};

		const changePayload: onChangePayload = {
			instance: this,
			clientsCount: document.getConnectionsCount(),
			document,
			documentName: document.name,
			requestHeaders: request?.headers ?? new Headers(),
			requestParameters: getParameters(request),
			socketId: connection?.socketId ?? "",
			update,
			transactionOrigin: origin,
			connection: connection,
			context,
		};

		this.hooks("onChange", changePayload);

		if (shouldSkipStoreHooks(origin)) {
			return;
		}

		const storePayload: onStoreDocumentPayload = {
			instance: this,
			clientsCount: document.getConnectionsCount(),
			document,
			lastContext: context,
			lastTransactionOrigin: origin,
			documentName: document.name,
		};

		this.storeDocumentHooks(document, storePayload);
	}

	/**
	 * Create a new document by the given request
	 */
	public async createDocument(
		documentName: string,
		request: Request,
		socketId: string,
		connection: ConnectionConfiguration,
		context?: Context,
	): Promise<Document> {
		if (!documentName.trim()) {
			throw new Error("Document name must not be empty");
		}

		const existingLoadingDoc = this.loadingDocuments.get(documentName);

		if (existingLoadingDoc) {
			return existingLoadingDoc;
		}

		const existingDoc = this.documents.get(documentName);
		if (existingDoc) {
			return Promise.resolve(existingDoc);
		}

		const loadDocPromise = this.loadDocument(
			documentName,
			request,
			socketId,
			connection,
			context,
		);

		this.loadingDocuments.set(documentName, loadDocPromise);

		try {
			const doc = await loadDocPromise;
			this.documents.set(documentName, doc);
			this.loadingDocuments.delete(documentName);
			return doc;
		} catch (e) {
			this.loadingDocuments.delete(documentName);
			throw e;
		}
	}

	async loadDocument(
		documentName: string,
		request: Request,
		socketId: string,
		connectionConfig: ConnectionConfiguration,
		context?: Context,
	): Promise<Document> {
		const requestHeaders = request.headers;
		const requestParameters = getParameters(request);

		const resolvedContext = (context ?? {}) as Context;

		const yDocOptions = await this.hooks("onCreateDocument", {
			documentName,
			requestHeaders,
			requestParameters,
			connectionConfig,
			context: resolvedContext,
			socketId,
			instance: this,
		});

		const document = new Document(
			documentName,
			{
				...this.configuration.yDocOptions,
				...yDocOptions,
			},
			{
				flushDelay: this.configuration.flushDelay,
				flushMaxBytes: this.configuration.flushMaxBytes,
			},
		);

		const hookPayload = {
			instance: this,
			context: resolvedContext,
			connectionConfig,
			document,
			documentName,
			socketId,
			requestHeaders,
			requestParameters,
		};

		try {
			await this.hooks(
				"onLoadDocument",
				hookPayload,
				(loadedDocument: Doc | Uint8Array | undefined) => {
					// the hook returned the document it was given, and encoding a
					// document's own state to apply it back can never add content
					if (loadedDocument === document) return;

					if (loadedDocument instanceof Doc) {
						applyUpdate(document, encodeStateAsUpdate(loadedDocument));
					} else if (loadedDocument instanceof Uint8Array) {
						applyUpdate(document, loadedDocument);
					}
				},
			);
		} catch (e) {
			this.closeConnections(documentName);
			// the document is not in `this.documents` yet — `createDocument` only
			// registers it once this promise resolves — so `unloadDocument` would
			// bail out before destroying it
			document.destroy();
			throw e;
		}

		// State applied in onLoadDocument (e.g. by the Database extension) sits in
		// the broadcast buffer. Nobody is connected yet, so flush it now; left for
		// the scheduled flush it would reach the first client as a full update
		// after that client has already been synced.
		document.flush();
		document.isLoading = false;

		document.onUpdate(
			(document: Document, origin: unknown, update: Uint8Array) => {
				document.lastChangeTime = Date.now();

				this.handleDocumentUpdate(document, origin, update);
			},
		);

		try {
			await this.hooks("afterLoadDocument", hookPayload);
		} catch (e) {
			// As above, the document is not registered yet, so destroy it here.
			// Earlier afterLoadDocument hooks may already have set things up for
			// it (the redis extension subscribes there), so let extensions tear
			// that down. This runs while the failed load still holds the
			// `loadingDocuments` entry, so no other load of this name can have
			// started yet.
			// Cleanup is best effort: neither a throwing destroy listener nor a
			// failing cleanup hook may skip the remaining cleanup or replace the
			// original load error.
			// An earlier afterLoadDocument hook may have changed the document and
			// scheduled onStoreDocument; drop that store so the failed document is
			// never persisted.
			this.debouncer.cancel(`onStoreDocument-${documentName}`);
			try {
				document.destroy();
			} catch (error) {
				console.error(error);
			}
			for (const extension of this.configuration.extensions) {
				if (typeof extension.afterUnloadDocument !== "function") continue;
				try {
					await extension.afterUnloadDocument({ instance: this, documentName });
				} catch (error: any) {
					console.error("[afterUnloadDocument]", error?.message ?? error);
				}
			}
			throw e;
		}

		// Same for changes made in afterLoadDocument: still nobody connected, so
		// flush before the first client is attached.
		document.flush();

		document.beforeBroadcastStateless(
			(document: Document, stateless: string) => {
				const hookPayload: beforeBroadcastStatelessPayload = {
					document,
					documentName: document.name,
					payload: stateless,
				};

				this.hooks("beforeBroadcastStateless", hookPayload);
			},
		);

		document.beforeHandleAwareness(
			(document, states, transactionOrigin, removedClients) => {
				const connection =
					isTransactionOrigin(transactionOrigin) &&
					transactionOrigin.source === "connection"
						? transactionOrigin.connection
						: undefined;
				const request = connection?.request;
				return this.hooks("beforeHandleAwareness", {
					awareness: document.awareness,
					clientsCount: document.getConnectionsCount(),
					context: connection?.context,
					document,
					documentName: document.name,
					instance: this,
					requestHeaders: request?.headers ?? new Headers(),
					requestParameters: request
						? getParameters(request)
						: new URLSearchParams(),
					socketId: connection?.socketId ?? "",
					transactionOrigin,
					connection,
					states,
					removedClients,
				});
			},
			// Asked per update, as extensions can be added later. The default no-op
			// is not a hook.
			() =>
				this.configuration.extensions.some(
					(extension) =>
						typeof extension.beforeHandleAwareness === "function" &&
						extension.beforeHandleAwareness !== defaultBeforeHandleAwareness,
				),
		);

		document.awareness.on(
			"update",
			(update: AwarenessUpdate, origin: unknown) => {
				this.hooks("onAwarenessUpdate", {
					document,
					documentName,
					instance: this,
					...update,
					transactionOrigin: origin,
					connection:
						isTransactionOrigin(origin) && origin.source === "connection"
							? origin.connection
							: undefined,
					awareness: document.awareness,
					states: awarenessStatesToArray(document.awareness.getStates()),
				});
			},
		);

		return document;
	}

	storeDocumentHooks(
		document: Document,
		hookPayload: onStoreDocumentPayload,
		immediately?: boolean,
	) {
		const debounceId = `onStoreDocument-${document.name}`;
		return this.debouncer.debounce(
			debounceId,
			async () => {
				try {
					await document.saveMutex.runExclusive(async () => {
						await this.hooks("onStoreDocument", hookPayload);
						await this.hooks("afterStoreDocument", hookPayload);
					});
					this.failedStores.delete(document.name);
				} catch (error: any) {
					if (error instanceof SkipFurtherHooksError) {
						this.failedStores.delete(document.name);
						// Another extension handled this — proceed to unload
						setTimeout(() => {
							if (this.shouldUnloadDocument(document)) {
								this.unloadDocument(document);
							}
						}, 0);
						return;
					}

					if (this.isShuttingDown) {
						console.error(
							"Caught error during storeDocumentHooks while shutting down. The document is unloaded with its unsaved changes",
							error,
						);
						setTimeout(() => {
							if (this.shouldUnloadDocument(document)) {
								this.unloadDocument(document);
							}
						}, 0);
						return;
					}

					this.failedStores.set(document.name, hookPayload);
					console.error(
						"Caught error during storeDocumentHooks. Document stays in memory to avoid data loss",
						error,
					);
					return;
				}

				setTimeout(() => {
					if (this.shouldUnloadDocument(document)) {
						this.unloadDocument(document);
					}
				}, 0);
			},
			immediately ? 0 : this.configuration.debounce,
			this.configuration.maxDebounce,
		);
	}

	/**
	 * Run the given hook on all configured extensions.
	 * Runs the given callback after each hook.
	 */
	// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
	hooks<T extends HookName>(
		name: T,
		payload: HookPayloadByName<Context>[T],
		// biome-ignore lint/complexity/noBannedTypes: <explanation>
		callback: Function | null = null,
	): Promise<any> {
		const { extensions } = this.configuration;

		// create a new `thenable` chain
		// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/resolve
		let chain = Promise.resolve();

		// A rejection travels through the catch handler of every extension that
		// follows the failing one, so remember that it was already logged.
		let logged = false;

		extensions
			// get me all extensions which have the given hook
			.filter((extension) => typeof extension[name] === "function")
			// run through all the configured hooks
			.forEach((extension) => {
				chain = chain
					.then(() => (extension[name] as any)?.(payload))
					.catch((error) => {
						// Log the error itself, so its stack shows where it was thrown. A
						// SkipFurtherHooksError ends the chain on purpose, so its message is
						// enough.
						if (error?.message && !logged) {
							logged = true;
							console.error(
								`[${name}]`,
								error instanceof SkipFurtherHooksError ? error.message : error,
							);
						}

						throw error;
					});

				if (callback) {
					chain = chain.then((...args: any[]) => callback(...args));
				}
			});

		return chain;
	}

	shouldUnloadDocument(document: Document): boolean {
		const hasPendingWork =
			this.debouncer.isDebounced(`onStoreDocument-${document.name}`) ||
			this.debouncer.isCurrentlyExecuting(`onStoreDocument-${document.name}`) ||
			document.saveMutex.isLocked();

		return hasPendingWork === false && document.getConnectionsCount() === 0;
	}

	async unloadDocument(document: Document): Promise<any> {
		const documentName = document.name;

		// Only unload if this exact instance is still registered under the name.
		// A late call for an already-unloaded instance must not delete a newer one.
		if (this.documents.get(documentName) !== document) return;

		if (!this.shouldUnloadDocument(document)) return;

		if (this.unloadingDocuments.has(documentName))
			return this.unloadingDocuments.get(documentName);

		// we need to make sure that the logic runs just once, even if multiple clients disconnect together
		const actualUnloadingLogic = async () => {
			try {
				await this.hooks("beforeUnloadDocument", {
					instance: this,
					documentName,
					document,
				});
			} catch (e) {
				return;
			}

			// need sync check here as well, to avoid timing problems
			if (!this.shouldUnloadDocument(document)) return;

			// Re-check instance identity before delete (hooks / races may have replaced it).
			// If the name no longer points at this instance, nothing can reach it any
			// more, so destroy it. Leave the registered instance and the name's
			// afterUnloadDocument alone.
			if (this.documents.get(documentName) !== document) {
				document.destroy();
				return;
			}

			this.documents.delete(documentName);
			this.failedStores.delete(documentName);
			document.destroy();
			await this.hooks("afterUnloadDocument", { instance: this, documentName });
		};

		const unloading = actualUnloadingLogic();

		this.unloadingDocuments.set(documentName, Promise.resolve(unloading));

		await unloading;

		this.unloadingDocuments.delete(documentName);
	}

	async openDirectConnection(
		documentName: string,
		context?: Context,
	): Promise<DirectConnection<Context>> {
		const connectionConfig: ConnectionConfiguration = {
			isAuthenticated: true,
			readOnly: false,
		};

		const document: Document = await this.createDocument(
			documentName,
			new Request("http://localhost"), // direct connection has no request params
			crypto.randomUUID(),
			connectionConfig,
			context,
		);

		return new DirectConnection<Context>(document, this, context);
	}
}
