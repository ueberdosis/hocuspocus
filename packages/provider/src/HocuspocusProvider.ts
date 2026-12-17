import {
	awarenessStatesToArray,
	makeRoutingKey,
	parseRoutingKey,
} from "@hocuspocus/common";
import { Awareness, removeAwarenessStates } from "y-protocols/awareness";
import * as Y from "yjs";
import EventEmitter from "./EventEmitter.ts";
import type { CompleteHocuspocusProviderWebsocketConfiguration } from "./HocuspocusProviderWebsocket.ts";
import { HocuspocusProviderWebsocket } from "./HocuspocusProviderWebsocket.ts";
import { IncomingMessage } from "./IncomingMessage.ts";
import { MessageReceiver } from "./MessageReceiver.ts";
import { MessageSender } from "./MessageSender.ts";
import { AuthenticationMessage } from "./OutgoingMessages/AuthenticationMessage.ts";
import { AwarenessMessage } from "./OutgoingMessages/AwarenessMessage.ts";
import { StatelessMessage } from "./OutgoingMessages/StatelessMessage.ts";
import { SyncStepOneMessage } from "./OutgoingMessages/SyncStepOneMessage.ts";
import { UpdateMessage } from "./OutgoingMessages/UpdateMessage.ts";
import type {
	AuthorizedScope,
	ConstructableOutgoingMessage,
	onAuthenticatedParameters,
	onAuthenticationFailedParameters,
	onAwarenessChangeParameters,
	onAwarenessUpdateParameters,
	onCloseParameters,
	onDisconnectParameters,
	onMessageParameters,
	onOpenParameters,
	onOutgoingMessageParameters,
	onStatelessParameters,
	onStatusParameters,
	onSyncedParameters,
	onUnsyncedChangesParameters,
} from "./types.ts";
import { WebSocketStatus } from "./types.ts";

/**
 * Options of the socket that the provider creates for you when you pass a `url`.
 * They are handed to the new `HocuspocusProviderWebsocket` as they are.
 */
type ManagedWebsocketConfiguration = Partial<
	Pick<
		CompleteHocuspocusProviderWebsocketConfiguration,
		| "preserveTrailingSlash"
		| "WebSocketPolyfill"
		| "messageReconnectTimeout"
		| "delay"
		| "initialDelay"
		| "factor"
		| "maxAttempts"
		| "minDelay"
		| "maxDelay"
		| "jitter"
		| "timeout"
		| "handleTimeout"
		| "onMaxAttemptsFailed"
	>
>;

export type HocuspocusProviderConfiguration = Required<
	Pick<CompleteHocuspocusProviderConfiguration, "name">
> &
	Partial<CompleteHocuspocusProviderConfiguration> &
	(
		| (Required<Pick<CompleteHocuspocusProviderWebsocketConfiguration, "url">> &
				ManagedWebsocketConfiguration)
		| Required<
				Pick<CompleteHocuspocusProviderConfiguration, "websocketProvider">
		  >
	);

export interface CompleteHocuspocusProviderConfiguration {
	/**
	 * The identifier/name of your document
	 */
	name: string;
	/**
	 * The actual Y.js document
	 */
	document: Y.Doc;

	/**
	 * An Awareness instance to keep the presence state of all clients.
	 *
	 * You can disable sharing awareness information by passing `null`.
	 * Note that having no awareness information shared across all connections will break our ping checks
	 * and thus trigger reconnects. You should always have at least one Provider with enabled awareness per
	 * socket connection, or ensure that the Provider receives messages before running into `HocuspocusProviderWebsocket.messageReconnectTimeout`.
	 */
	awareness: Awareness | null;

	/**
	 * A token that’s sent to the backend for authentication purposes.
	 */
	token: string | (() => string) | (() => Promise<string>) | null;

	/**
	 * Hocuspocus websocket provider
	 */
	websocketProvider: HocuspocusProviderWebsocket;

	/**
	 * Enable session-aware multiplexing. When true, the provider embeds a unique
	 * sessionId in the documentName field of every message, allowing multiple
	 * providers with the same document name on a single WebSocket connection.
	 *
	 * Only set this to `true` when connecting to a v4 server that does
	 * support session awareness.
	 *
	 * Default: false
	 */
	sessionAwareness: boolean;

	/**
	 * Force syncing the document in the defined interval.
	 */
	forceSyncInterval: false | number;

	/**
	 * Batch outgoing document and awareness updates over a short window (in
	 * milliseconds) instead of sending one message per change. During heavy
	 * editing this drastically reduces the number of websocket messages: Yjs
	 * updates collected in the window are merged with `Y.mergeUpdates` into a
	 * single message, and awareness collapses to the latest state of each
	 * changed client.
	 *
	 * The window is a fixed batch, not a resetting debounce, so the added
	 * latency is capped at `flushDelay` even while the user keeps typing. Keep
	 * it small (e.g. 500) to avoid delaying what other clients see.
	 *
	 * Set to `false` (the default) to send every change immediately.
	 */
	flushDelay: false | number;

	onAuthenticated: (data: onAuthenticatedParameters) => void;
	onAuthenticationFailed: (data: onAuthenticationFailedParameters) => void;
	onOpen: (data: onOpenParameters) => void;
	onConnect: () => void;
	onStatus: (data: onStatusParameters) => void;
	onMessage: (data: onMessageParameters) => void;
	onOutgoingMessage: (data: onOutgoingMessageParameters) => void;
	onSynced: (data: onSyncedParameters) => void;
	onDisconnect: (data: onDisconnectParameters) => void;
	onClose: (data: onCloseParameters) => void;
	onDestroy: () => void;
	onAwarenessUpdate: (data: onAwarenessUpdateParameters) => void;
	onAwarenessChange: (data: onAwarenessChangeParameters) => void;
	onStateless: (data: onStatelessParameters) => void;
	onUnsyncedChanges: (data: onUnsyncedChangesParameters) => void;
}

export class AwarenessError extends Error {
	code = 1001;
}

export class HocuspocusProvider extends EventEmitter {
	public configuration: CompleteHocuspocusProviderConfiguration = {
		name: "",
		// @ts-expect-error
		document: undefined,
		// @ts-expect-error
		awareness: undefined,
		token: null,
		sessionAwareness: false,
		forceSyncInterval: false,
		flushDelay: false,
		onAuthenticated: () => null,
		onAuthenticationFailed: () => null,
		onOpen: () => null,
		onConnect: () => null,
		onMessage: () => null,
		onOutgoingMessage: () => null,
		onSynced: () => null,
		onStatus: () => null,
		onDisconnect: () => null,
		onClose: () => null,
		onDestroy: () => null,
		onAwarenessUpdate: () => null,
		onAwarenessChange: () => null,
		onStateless: () => null,
		onUnsyncedChanges: () => null,
	};

	isSynced = false;

	unsyncedChanges = 0;

	isAuthenticated = false;

	authorizedScope: AuthorizedScope | undefined = undefined;

	// @internal
	manageSocket = false;

	private _isAttached = false;

	/**
	 * Whether this provider has answered the server's SyncStep1 with its own
	 * SyncStep2 on the current connection. Until then no document update is
	 * sent: the server may lack the items it depends on, and the SyncStep2
	 * carries every change made before it.
	 */
	private hasSentSyncStepTwo = false;

	/**
	 * Outgoing document updates buffered for the current `flushDelay` window.
	 */
	private pendingUpdates: Uint8Array[] = [];

	/**
	 * Awareness client ids whose latest state should be sent on the next flush.
	 */
	private pendingAwarenessClients = new Set<number>();

	private flushTimeout: ReturnType<typeof setTimeout> | null = null;

	/**
	 * Unique session identifier for this provider instance.
	 * Used for multiplexing multiple providers with the same document name on a single WebSocket.
	 */
	sessionId: string = Math.random().toString(36).slice(2);

	/**
	 * The effective name used as the first VarString in messages.
	 * When `sessionAwareness` is enabled, returns a composite key (documentName\0sessionId).
	 * Otherwise, returns the plain document name.
	 */
	get effectiveName(): string {
		return this.configuration.sessionAwareness
			? makeRoutingKey(this.configuration.name, this.sessionId)
			: this.configuration.name;
	}

	intervals: any = {
		forceSync: null,
	};

	constructor(configuration: HocuspocusProviderConfiguration) {
		super();
		this.setConfiguration(configuration);

		this.configuration.document = configuration.document
			? configuration.document
			: new Y.Doc();
		this.configuration.awareness =
			configuration.awareness !== undefined
				? configuration.awareness
				: new Awareness(this.document);

		this.on("open", this.configuration.onOpen);
		this.on("message", this.configuration.onMessage);
		this.on("outgoingMessage", this.configuration.onOutgoingMessage);
		this.on("synced", this.configuration.onSynced);
		this.on("destroy", this.configuration.onDestroy);
		this.on("awarenessUpdate", this.configuration.onAwarenessUpdate);
		this.on("awarenessChange", this.configuration.onAwarenessChange);
		this.on("stateless", this.configuration.onStateless);
		this.on("unsyncedChanges", this.configuration.onUnsyncedChanges);

		this.on("authenticated", this.configuration.onAuthenticated);
		this.on("authenticationFailed", this.configuration.onAuthenticationFailed);

		this.awareness?.on("update", () => {
			this.emit("awarenessUpdate", {
				states: awarenessStatesToArray(this.awareness!.getStates()),
			});
		});

		this.awareness?.on("change", () => {
			this.emit("awarenessChange", {
				states: awarenessStatesToArray(this.awareness!.getStates()),
			});
		});

		this.document.on("update", this.boundDocumentUpdateHandler);
		this.awareness?.on("update", this.boundAwarenessUpdateHandler);

		this.registerEventListeners();

		if (
			this.configuration.forceSyncInterval &&
			typeof this.configuration.forceSyncInterval === "number"
		) {
			this.intervals.forceSync = setInterval(
				this.forceSync.bind(this),
				this.configuration.forceSyncInterval,
			);
		}

		if (this.manageSocket) {
			this.attach();
		}
	}

	boundDocumentUpdateHandler = this.documentUpdateHandler.bind(this);

	boundAwarenessUpdateHandler = this.awarenessUpdateHandler.bind(this);

	boundPageHide = this.pageHide.bind(this);

	boundOnOpen = this.onOpen.bind(this);

	boundOnClose = this.onClose.bind(this);

	forwardConnect = () => this.emit("connect");

	forwardStatus = (e: onStatusParameters) => this.emit("status", e);

	forwardClose = (e: onCloseParameters) => this.emit("close", e);

	forwardDisconnect = (e: onDisconnectParameters) => this.emit("disconnect", e);

	forwardDestroy = () => this.emit("destroy");

	public setConfiguration(
		configuration: Partial<HocuspocusProviderConfiguration> = {},
	): void {
		if (!configuration.websocketProvider) {
			this.manageSocket = true;
			this.configuration.websocketProvider = new HocuspocusProviderWebsocket(
				configuration as CompleteHocuspocusProviderWebsocketConfiguration,
			);
		}

		this.configuration = { ...this.configuration, ...configuration };
	}

	get document() {
		return this.configuration.document;
	}

	public get isAttached() {
		return this._isAttached;
	}

	get awareness() {
		return this.configuration.awareness;
	}

	get hasUnsyncedChanges(): boolean {
		return this.unsyncedChanges > 0;
	}

	private resetUnsyncedChanges() {
		this.unsyncedChanges = 1;
		this.emit("unsyncedChanges", { number: this.unsyncedChanges });
	}

	incrementUnsyncedChanges() {
		this.unsyncedChanges += 1;
		this.emit("unsyncedChanges", { number: this.unsyncedChanges });
	}

	decrementUnsyncedChanges() {
		if (this.unsyncedChanges > 0) {
			this.unsyncedChanges -= 1;
		}

		if (this.unsyncedChanges === 0) {
			this.synced = true;
		}

		this.emit("unsyncedChanges", { number: this.unsyncedChanges });
	}

	forceSync() {
		this.resetUnsyncedChanges();

		this.send(SyncStepOneMessage, {
			document: this.document,
			documentName: this.effectiveName,
		});
	}

	pageHide() {
		if (this.awareness) {
			removeAwarenessStates(
				this.awareness,
				[this.document.clientID],
				"page hide",
			);
		}

		// With `flushDelay`, changes wait for a timer that never fires once the
		// page is gone, so send them now.
		this.flushPendingUpdates();
	}

	registerEventListeners() {
		if (typeof window === "undefined" || !("addEventListener" in window)) {
			return;
		}

		window.addEventListener("pagehide", this.boundPageHide);
	}

	sendStateless(payload: string) {
		this.send(StatelessMessage, {
			documentName: this.effectiveName,
			payload,
		});
	}

	async sendToken() {
		let token: string | null;
		try {
			token = await this.getToken();
		} catch (error) {
			this.permissionDeniedHandler(
				`Failed to get token during sendToken(): ${error}`,
			);
			return;
		}

		this.send(AuthenticationMessage, {
			token: token ?? "",
			documentName: this.effectiveName,
		});
	}

	private get batchingEnabled(): boolean {
		return (
			!!this.configuration.flushDelay &&
			typeof this.configuration.flushDelay === "number"
		);
	}

	documentUpdateHandler(update: Uint8Array, origin: any) {
		if (origin === this) {
			return;
		}

		if (!this.hasSentSyncStepTwo) {
			// The SyncStep2 carries this change and its ack settles the count.
			if (this.unsyncedChanges === 0) {
				this.incrementUnsyncedChanges();
			}
			return;
		}

		if (!this.batchingEnabled) {
			// Send first: an unsyncedChanges listener that edits the document must
			// not get its update out ahead of this one. The ack arrives later.
			this.send(UpdateMessage, { update, documentName: this.effectiveName });
			this.incrementUnsyncedChanges();
			return;
		}

		// Count one outstanding change per batch: the server acks once per
		// merged message, so incrementing per buffered update would never balance.
		// Buffer first: an unsyncedChanges listener that edits the document must
		// find this batch already started.
		const startsBatch = this.pendingUpdates.length === 0;
		this.pendingUpdates.push(update);

		if (startsBatch) {
			this.incrementUnsyncedChanges();
		}

		this.scheduleFlush();
	}

	awarenessUpdateHandler({ added, updated, removed }: any, origin: any) {
		if (origin === this) {
			return;
		}

		const changedClients = added.concat(updated).concat(removed);

		if (!this.batchingEnabled) {
			this.send(AwarenessMessage, {
				awareness: this.awareness,
				clients: changedClients,
				documentName: this.effectiveName,
			});
			return;
		}

		for (const client of changedClients) {
			this.pendingAwarenessClients.add(client);
		}

		this.scheduleFlush();
	}

	private scheduleFlush() {
		// Fixed-window batching: the first pending change starts the timer and
		// everything until it fires is flushed together, so latency stays capped
		// at `flushDelay` instead of growing while the user keeps typing.
		if (this.flushTimeout !== null) {
			return;
		}

		this.flushTimeout = setTimeout(() => {
			this.flushTimeout = null;
			this.flushPendingUpdates();
		}, this.configuration.flushDelay as number);
	}

	/**
	 * Send everything buffered for the current `flushDelay` window right away.
	 * Buffered document updates are merged into a single message and awareness
	 * collapses to the latest state of each changed client. Safe to call when
	 * nothing is pending.
	 */
	flushPendingUpdates() {
		if (this.flushTimeout !== null) {
			clearTimeout(this.flushTimeout);
			this.flushTimeout = null;
		}

		if (this.pendingUpdates.length > 0) {
			const update =
				this.pendingUpdates.length === 1
					? this.pendingUpdates[0]
					: Y.mergeUpdates(this.pendingUpdates);

			this.pendingUpdates = [];
			this.send(UpdateMessage, { update, documentName: this.effectiveName });
		}

		if (this.pendingAwarenessClients.size > 0) {
			const clients = Array.from(this.pendingAwarenessClients);

			this.pendingAwarenessClients.clear();
			this.send(AwarenessMessage, {
				awareness: this.awareness,
				clients,
				documentName: this.effectiveName,
			});
		}
	}

	/**
	 * Indicates whether a first handshake with the server has been established
	 *
	 * Note: this does not mean all updates from the client have been persisted to the backend. For this,
	 * use `hasUnsyncedChanges`.
	 */
	get synced(): boolean {
		return this.isSynced;
	}

	set synced(state) {
		if (this.isSynced === state) {
			return;
		}

		this.isSynced = state;

		if (state) {
			this.emit("synced", { state });
		}
	}

	receiveStateless(payload: string) {
		this.emit("stateless", { payload });
	}

	// not needed, but provides backward compatibility with e.g. lexical/yjs
	async connect() {
		if (this.manageSocket) {
			return this.configuration.websocketProvider.connect();
		}

		console.warn(
			"HocuspocusProvider::connect() is deprecated and does not do anything. Please connect/disconnect on the websocketProvider, or attach/deattach providers.",
		);
	}

	disconnect() {
		if (this.manageSocket) {
			return this.configuration.websocketProvider.disconnect();
		}

		console.warn(
			"HocuspocusProvider::disconnect() is deprecated and does not do anything. Please connect/disconnect on the websocketProvider, or attach/deattach providers.",
		);
	}

	async onOpen(event: Event) {
		this.isAuthenticated = false;

		this.emit("open", { event });
		await this.authenticateAndSync();
	}

	/**
	 * Send a fresh token and restart the sync on the socket that is already
	 * open, without reconnecting. If `token` is a function, it is called again.
	 *
	 * Safe to call from `onAuthenticationFailed`, for example when a
	 * short-lived token expired while the socket stayed open. The provider
	 * doesn't limit or delay these calls, so keep your own attempt count to
	 * avoid a loop when the server keeps rejecting the token.
	 *
	 * Does nothing if the provider is detached or the socket is not connected
	 * (the provider asks for a token by itself once the socket opens), or if it
	 * is already authenticated (for example when a delayed retry runs after an
	 * earlier one succeeded).
	 */
	async authenticate() {
		if (
			!this._isAttached ||
			this.isAuthenticated ||
			this.configuration.websocketProvider.status !== WebSocketStatus.Connected
		) {
			return;
		}

		await this.authenticateAndSync();
	}

	private async authenticateAndSync() {
		await this.sendToken();
		this.startSync();
	}

	async getToken() {
		if (typeof this.configuration.token === "function") {
			const token = await this.configuration.token();
			return token;
		}

		return this.configuration.token;
	}

	startSync() {
		this.hasSentSyncStepTwo = false;
		this.resetUnsyncedChanges();

		this.send(SyncStepOneMessage, {
			document: this.document,
			documentName: this.effectiveName,
		});

		if (this.awareness && this.awareness.getLocalState() !== null) {
			this.send(AwarenessMessage, {
				awareness: this.awareness,
				clients: [this.document.clientID],
				documentName: this.effectiveName,
			});
		}
	}

	send(message: ConstructableOutgoingMessage, args: any) {
		if (!this._isAttached) return;

		const messageSender = new MessageSender(message, args);

		this.emit("outgoingMessage", { message: messageSender.message });
		messageSender.send(this.configuration.websocketProvider);
	}

	onMessage(event: MessageEvent) {
		const message = new IncomingMessage(event.data);

		const rawKey = message.readVarString();
		// Extract actual documentName from potentially composite routing key
		const { documentName } = parseRoutingKey(rawKey);

		message.writeVarString(this.effectiveName);

		this.emit("message", { event, message: new IncomingMessage(event.data) });

		new MessageReceiver(message).apply(this, true);
	}

	/**
	 * Called once this provider has sent its SyncStep2 on the current
	 * connection. Document updates are sent from now on.
	 *
	 * `sentState` is the document the SyncStep2 was encoded from. Changes
	 * made while it was being sent are not in it, so they go out as an update.
	 */
	syncStepTwoSent(sentState: Y.Snapshot) {
		this.hasSentSyncStepTwo = true;

		if (!Y.equalSnapshots(sentState, Y.snapshot(this.document))) {
			this.documentUpdateHandler(
				Y.encodeStateAsUpdate(this.document, Y.encodeStateVector(sentState.sv)),
				null,
			);
		}
	}

	onClose() {
		this.isAuthenticated = false;
		this.synced = false;
		this.hasSentSyncStepTwo = false;

		// The next connection's SyncStep2 carries these changes.
		this.configuration.websocketProvider.removeQueuedUpdates(
			this.effectiveName,
		);

		// Drop anything buffered for batching; the reconnect sync handshake will
		// reconcile these changes from the document via state vectors.
		if (this.flushTimeout !== null) {
			clearTimeout(this.flushTimeout);
			this.flushTimeout = null;
		}
		this.pendingUpdates = [];
		this.pendingAwarenessClients.clear();

		// update awareness (all users except local left)
		if (this.awareness) {
			removeAwarenessStates(
				this.awareness,
				Array.from(this.awareness.getStates().keys()).filter(
					(client) => client !== this.document.clientID,
				),
				this,
			);
		}
	}

	destroy() {
		this.emit("destroy");

		if (this.intervals.forceSync) {
			clearInterval(this.intervals.forceSync);
		}

		if (this.awareness) {
			removeAwarenessStates(
				this.awareness,
				[this.document.clientID],
				"provider destroy",
			);
			this.awareness.off("update", this.boundAwarenessUpdateHandler);
			this.awareness.destroy();
		}

		// Send any buffered updates before the socket is torn down. The websocket
		// safely queues the message if it is no longer open.
		this.flushPendingUpdates();

		this.document.off("update", this.boundDocumentUpdateHandler);

		this.removeAllListeners();

		this.detach();

		if (this.manageSocket) {
			this.configuration.websocketProvider.destroy();
		}

		if (typeof window === "undefined" || !("removeEventListener" in window)) {
			return;
		}

		window.removeEventListener("pagehide", this.boundPageHide);
	}

	detach() {
		this.configuration.websocketProvider.off(
			"connect",
			this.configuration.onConnect,
		);
		this.configuration.websocketProvider.off("connect", this.forwardConnect);

		this.configuration.websocketProvider.off("status", this.forwardStatus);
		this.configuration.websocketProvider.off(
			"status",
			this.configuration.onStatus,
		);

		this.configuration.websocketProvider.off("open", this.boundOnOpen);
		this.configuration.websocketProvider.off("close", this.boundOnClose);
		this.configuration.websocketProvider.off(
			"close",
			this.configuration.onClose,
		);
		this.configuration.websocketProvider.off("close", this.forwardClose);
		this.configuration.websocketProvider.off(
			"disconnect",
			this.configuration.onDisconnect,
		);
		this.configuration.websocketProvider.off(
			"disconnect",
			this.forwardDisconnect,
		);
		this.configuration.websocketProvider.off(
			"destroy",
			this.configuration.onDestroy,
		);
		this.configuration.websocketProvider.off("destroy", this.forwardDestroy);

		this.configuration.websocketProvider.detach(this);

		this._isAttached = false;
	}

	attach() {
		if (this._isAttached) return;

		this.configuration.websocketProvider.on(
			"connect",
			this.configuration.onConnect,
		);
		this.configuration.websocketProvider.on("connect", this.forwardConnect);

		this.configuration.websocketProvider.on(
			"status",
			this.configuration.onStatus,
		);
		this.configuration.websocketProvider.on("status", this.forwardStatus);

		this.configuration.websocketProvider.on("open", this.boundOnOpen);

		this.configuration.websocketProvider.on("close", this.boundOnClose);
		this.configuration.websocketProvider.on(
			"close",
			this.configuration.onClose,
		);
		this.configuration.websocketProvider.on("close", this.forwardClose);

		this.configuration.websocketProvider.on(
			"disconnect",
			this.configuration.onDisconnect,
		);
		this.configuration.websocketProvider.on(
			"disconnect",
			this.forwardDisconnect,
		);

		this.configuration.websocketProvider.on(
			"destroy",
			this.configuration.onDestroy,
		);
		this.configuration.websocketProvider.on("destroy", this.forwardDestroy);

		this.configuration.websocketProvider.attach(this);

		this._isAttached = true;
	}

	permissionDeniedHandler(reason: string) {
		this.isAuthenticated = false;
		this.emit("authenticationFailed", { reason });
	}

	authenticatedHandler(scope: string) {
		this.isAuthenticated = true;
		this.authorizedScope = scope as AuthorizedScope;

		this.emit("authenticated", { scope });
	}

	setAwarenessField(key: string, value: any) {
		if (!this.awareness) {
			throw new AwarenessError(
				`Cannot set awareness field "${key}" to ${JSON.stringify(value)}. You have disabled Awareness for this provider by explicitly passing awareness: null in the provider configuration.`,
			);
		}
		this.awareness.setLocalStateField(key, value);
	}
}
