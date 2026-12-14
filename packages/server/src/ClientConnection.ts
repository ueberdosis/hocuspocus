import crypto from "node:crypto";
import {
	type CloseEvent,
	ConnectionTimeout,
	Forbidden,
	ResetConnection,
	Unauthorized,
	WsReadyStates,
} from "@hocuspocus/common";
import * as decoding from "lib0/decoding";
import Connection from "./Connection.ts";
import type Document from "./Document.ts";
import type { Hocuspocus } from "./Hocuspocus.ts";
import { IncomingMessage as SocketIncomingMessage } from "./IncomingMessage.ts";
import { OutgoingMessage } from "./OutgoingMessage.ts";
import type {
	ConnectionConfiguration,
	WebSocketLike,
	afterHandleMessagePayload,
	beforeHandleMessagePayload,
	beforeSyncPayload,
	onDisconnectPayload,
} from "./types.ts";
import { MessageType } from "./types.ts";
import { getParameters } from "./util/getParameters.ts";

type HookPayload<Context> = {
	instance: Hocuspocus;
	request: Request;
	requestHeaders: Headers;
	requestParameters: URLSearchParams;
	socketId: string;
	connectionConfig: ConnectionConfiguration;
	context: Context;
	providerVersion: string | null;
};

/**
 * The `ClientConnection` class is responsible for handling an incoming WebSocket
 *
 * TODO-refactor:
 * - use event handlers instead of calling hooks directly, hooks should probably be called from Hocuspocus.ts
 */
export class ClientConnection<Context = any> {
	// Map of established document connections, keyed by rawKey (composite or plain)
	private readonly documentConnections: Record<string, Connection<Context>> =
		{};

	// While the connection will be establishing messages will
	// be queued and handled later.
	private readonly incomingMessageQueue: Record<string, Uint8Array[]> = {};

	// Tracks the number of bytes buffered per document key, so the total amount
	// of unauthenticated buffered data can be bounded (see GHSA-xwhh-v746-pj9m).
	private readonly incomingMessageQueueBytes: Record<string, number> = {};

	// While the connection is establishing, keep track of which documents have received auth
	private readonly documentConnectionsEstablished = new Set<string>();

	// Hook payloads keyed by rawKey (composite or plain)
	private readonly hookPayloads: Record<string, HookPayload<Context>> = {};

	private readonly callbacks = {
		onClose: [(document: Document, payload: onDisconnectPayload) => {}],
	};

	// Every new connection gets a unique identifier.
	private readonly socketId = crypto.randomUUID();

	timeout: number;

	private readonly authenticationTimeout: number;

	private readonly maxUnauthenticatedQueueSize: number;

	private readonly maxUnauthenticatedQueueMessages: number;

	private readonly maxPendingDocuments: number;

	pingInterval: NodeJS.Timeout;

	lastMessageReceivedAt = Date.now();

	/**
	 * Report out-of-band activity on this connection, e.g. a WebSocket pong.
	 * This keeps healthy but otherwise silent clients from hitting the idle
	 * timeout. Integrations that run Hocuspocus behind their own WebSocket
	 * server can call this from their pong handler.
	 */
	touch() {
		this.lastMessageReceivedAt = Date.now();
	}

	// When the connection was opened. Used to enforce a pre-authentication
	// deadline that inbound traffic cannot refresh.
	private readonly connectionEstablishedAt = Date.now();

	// Set once any document on this connection has successfully authenticated.
	// Sticky on purpose: once a client has proven itself, the normal idle-timeout
	// logic applies for the rest of the socket's life, even if it later closes all
	// of its documents.
	private hasAuthenticated = false;

	// Set once the connection has been proactively torn down (timeout or a limit
	// breach). Guards against processing — and re-logging — frames that were
	// already in flight when we decided to close the socket.
	private terminated = false;

	/**
	 * The `ClientConnection` class receives incoming WebSocket connections,
	 * runs all hooks:
	 *
	 *  - onConnect for all connections
	 *  - onAuthenticate only if required
	 *
	 * … and if nothings fails it'll fully establish the connection and
	 * load the Document then.
	 */
	constructor(
		private readonly websocket: WebSocketLike,
		private readonly request: Request,
		private readonly documentProvider: {
			createDocument: Hocuspocus["createDocument"];
		},
		// TODO: change to events
		private readonly hooks: Hocuspocus["hooks"],
		private readonly opts: {
			timeout: number;
			authenticationTimeout?: number;
			maxUnauthenticatedQueueSize?: number;
			maxUnauthenticatedQueueMessages?: number;
			maxPendingDocuments?: number;
		},
		private readonly defaultContext: Context = {} as Context,
	) {
		this.timeout = opts.timeout;
		this.authenticationTimeout = opts.authenticationTimeout ?? opts.timeout;
		this.maxUnauthenticatedQueueSize =
			opts.maxUnauthenticatedQueueSize ?? 5 * 1024 * 1024;
		this.maxUnauthenticatedQueueMessages =
			opts.maxUnauthenticatedQueueMessages ?? 1_000;
		this.maxPendingDocuments = opts.maxPendingDocuments ?? 100;
		// Check often enough to enforce the shorter of the two deadlines.
		this.pingInterval = setInterval(
			this.check,
			Math.min(this.timeout, this.authenticationTimeout),
		);
	}

	private readonly socketClosedCallbacks: Array<() => void> = [];

	/**
	 * Handle WebSocket close event. Call this from your integration
	 * when the WebSocket connection closes.
	 */
	handleClose(event?: CloseEvent) {
		this.close(event);
		clearInterval(this.pingInterval);
		this.notifySocketClosed();
	}

	/**
	 * Set a callback that runs once the socket is closed or torn down.
	 */
	public onSocketClosed(callback: () => void): ClientConnection {
		this.socketClosedCallbacks.push(callback);

		return this;
	}

	private notifySocketClosed() {
		const callbacks = this.socketClosedCallbacks.splice(0);
		for (const callback of callbacks) {
			callback();
		}
	}

	/**
	 * Whether this socket has no `Connection` for some document yet: it has
	 * not requested a document, a document is still in `onConnect` /
	 * `onAuthenticate`, or it is waiting for its document to load.
	 */
	public hasPendingDocuments(): boolean {
		const rawKeys = Object.keys(this.hookPayloads);

		return (
			rawKeys.length === 0 ||
			rawKeys.some((rawKey) => !this.documentConnections[rawKey])
		);
	}

	/**
	 * Whether this socket is still waiting for `documentName` to load.
	 */
	public hasPendingDocument(documentName: string): boolean {
		return Object.keys(this.hookPayloads).some((rawKey) => {
			const separatorIndex = rawKey.indexOf("\0");
			const rawDocumentName =
				separatorIndex === -1 ? rawKey : rawKey.substring(0, separatorIndex);

			return rawDocumentName === documentName && !this.documentConnections[rawKey];
		});
	}

	/**
	 * Tear down the connection and close the underlying socket.
	 */
	public forceClose(event: CloseEvent = ResetConnection) {
		this.terminate(event);
	}

	private close(event?: CloseEvent) {
		Object.values(this.documentConnections).forEach((connection) =>
			connection.close(event),
		);

		// Release any buffered pre-authentication state. Without this, a
		// timed-out or rejected connection would keep its queued messages and
		// hook payloads in memory until the process exits (GHSA-xwhh-v746-pj9m).
		for (const rawKey of Object.keys(this.incomingMessageQueue)) {
			delete this.incomingMessageQueue[rawKey];
			delete this.incomingMessageQueueBytes[rawKey];
		}
		for (const rawKey of Object.keys(this.hookPayloads)) {
			delete this.hookPayloads[rawKey];
		}
		this.documentConnectionsEstablished.clear();
	}

	/**
	 * Tear down the connection: release the established document connections and
	 * the buffered pre-authentication state, then close the underlying socket.
	 * Closing the socket is essential — otherwise an unauthenticated client can
	 * keep the socket (and its resources) open even after a timeout fires.
	 */
	private terminate(event?: CloseEvent) {
		if (this.terminated) {
			return;
		}
		this.terminated = true;

		this.close(event);

		if (
			this.websocket.readyState !== WsReadyStates.Closing &&
			this.websocket.readyState !== WsReadyStates.Closed
		) {
			this.websocket.close(event?.code, event?.reason);
		}

		clearInterval(this.pingInterval);
		this.notifySocketClosed();
	}

	/**
	 * Close the connection if no messages have been received within the timeout period.
	 * This replaces application-level ping/pong to maintain backward compatibility
	 * with older provider versions that don't understand Ping/Pong message types.
	 * Awareness updates (~every 30s) keep active connections alive.
	 */
	private check = () => {
		// Until the connection has authenticated at least one document, use an
		// absolute deadline based on when the connection opened. Inbound traffic
		// updates `lastMessageReceivedAt`, so a flood of unauthenticated frames
		// could otherwise refresh the timeout forever and keep the socket alive.
		// Once authenticated, fall back to the normal idle behavior — even if the
		// client later closes all of its documents — so an established client that
		// keeps its socket open is not closed based on the original open time.
		if (this.hasAuthenticated) {
			if (Date.now() - this.lastMessageReceivedAt > this.timeout) {
				this.terminate(ConnectionTimeout);
			}
		} else if (
			Date.now() - this.connectionEstablishedAt >
			this.authenticationTimeout
		) {
			this.terminate(ConnectionTimeout);
		}
	};

	// Total bytes currently buffered for unauthenticated documents on this
	// connection. Derived on demand so the various cleanup paths only need to
	// delete their keys without keeping a running counter in sync.
	private getQueuedBytes(): number {
		let total = 0;
		for (const rawKey of Object.keys(this.incomingMessageQueueBytes)) {
			total += this.incomingMessageQueueBytes[rawKey];
		}
		return total;
	}

	// Total number of messages currently buffered for unauthenticated documents.
	private getQueuedMessageCount(): number {
		let total = 0;
		for (const rawKey of Object.keys(this.incomingMessageQueue)) {
			total += this.incomingMessageQueue[rawKey].length;
		}
		return total;
	}

	// Number of distinct documents on this connection that have not yet finished
	// authenticating. Each holds its own queue and hook payload, so this is capped
	// to prevent a single connection from amplifying memory usage by fanning out
	// across many document names. We count by `isAuthenticated` (not by whether an
	// Auth frame has been seen) so that sending an Auth frame first — which marks
	// the document as "establishing" but keeps its hook payload alive while a slow
	// `onAuthenticate` runs — cannot be used to bypass the limit.
	private getPendingDocumentCount(): number {
		let total = 0;
		for (const rawKey of Object.keys(this.hookPayloads)) {
			if (!this.hookPayloads[rawKey].connectionConfig.isAuthenticated) {
				total += 1;
			}
		}
		return total;
	}

	/**
	 * Set a callback that will be triggered when the connection is closed
	 */
	public onClose(
		callback: (document: Document, payload: onDisconnectPayload) => void,
	): ClientConnection {
		this.callbacks.onClose.push(callback);

		return this;
	}

	/**
	 * Create a new connection by the given request and document
	 */
	private createConnection(
		connection: WebSocketLike,
		document: Document,
		hookPayload: (typeof this.hookPayloads)[string],
		sessionId: string | null,
		providerVersion: string | null,
	): Connection {
		const instance = new Connection(
			connection,
			hookPayload.request,
			document,
			hookPayload.socketId,
			hookPayload.context,
			hookPayload.connectionConfig.readOnly,
			sessionId,
			providerVersion,
		);

		instance.onClose(async (document, event) => {
			// Wait for any pending message processing to complete before running
			// disconnect hooks. This ensures that document updates from queued messages
			// are applied (and their debounced onStoreDocument scheduled) before the
			// disconnect handler checks whether to call executeNow.
			await instance.waitForPendingMessages();

			const disconnectHookPayload: onDisconnectPayload = {
				instance: this.documentProvider as Hocuspocus, // TODO, this will be removed when we use events instead of hooks for this class
				clientsCount: document.getConnectionsCount(),
				context: hookPayload.context,
				document,
				socketId: hookPayload.socketId,
				documentName: document.name,
				requestHeaders: hookPayload.request.headers,
				requestParameters: getParameters(hookPayload.request),
			};

			try {
				await this.hooks("onDisconnect", disconnectHookPayload);
			} catch (error: any) {
				console.error("[onDisconnect]", error?.message ?? error);
			} finally {
				this.callbacks.onClose.forEach((callback) =>
					callback(document, disconnectHookPayload),
				);
			}
		});

		instance.onStatelessCallback(async (payload) => {
			try {
				return await this.hooks("onStateless", payload);
			} catch (error: any) {
				if (error?.message) {
					// if a hook rejects and the error is empty, do nothing
					// this is only meant to prevent later hooks and the
					// default handler to do something. if an error is present
					// just rethrow it
					throw error;
				}
			}
		});

		instance.beforeHandleMessage((connection, update) => {
			const beforeHandleMessagePayload: beforeHandleMessagePayload = {
				instance: this.documentProvider as Hocuspocus, // TODO, this will be removed when we use events instead of hooks for this class
				clientsCount: document.getConnectionsCount(),
				context: hookPayload.context,
				document,
				socketId: hookPayload.socketId,
				connection,
				documentName: document.name,
				requestHeaders: hookPayload.request.headers,
				requestParameters: getParameters(hookPayload.request),
				update,
			};

			return this.hooks("beforeHandleMessage", beforeHandleMessagePayload);
		});

		instance.afterHandleMessage((connection, update) => {
			const afterHandleMessagePayload: afterHandleMessagePayload = {
				instance: this.documentProvider as Hocuspocus,
				clientsCount: document.getConnectionsCount(),
				context: hookPayload.context,
				document,
				socketId: hookPayload.socketId,
				connection,
				documentName: document.name,
				requestHeaders: hookPayload.request.headers,
				requestParameters: getParameters(hookPayload.request),
				update,
			};

			return this.hooks("afterHandleMessage", afterHandleMessagePayload);
		});

		instance.beforeSync((connection, payload) => {
			const beforeSyncPayload: beforeSyncPayload = {
				clientsCount: document.getConnectionsCount(),
				context: hookPayload.context,
				document,
				documentName: document.name,
				connection,
				type: payload.type,
				payload: payload.payload,
			};

			return this.hooks("beforeSync", beforeSyncPayload);
		});

		return instance;
	}

	// Once all hooks are run, we'll fully establish the connection:
	private setUpNewConnection = async (
		rawKey: string,
		documentName: string,
		sessionId: string | null,
		hookPayload: HookPayload<Context>,
	) => {
		// If no hook interrupts, create a document and connection
		const document = await this.documentProvider.createDocument(
			documentName,
			hookPayload.request,
			hookPayload.socketId,
			hookPayload.connectionConfig,
			hookPayload.context,
		);
		const connection = this.createConnection(this.websocket, document, hookPayload, sessionId, hookPayload.providerVersion);

		connection.onClose((document, event) => {
			delete this.hookPayloads[rawKey];
			delete this.documentConnections[rawKey];
			delete this.incomingMessageQueue[rawKey];
			delete this.incomingMessageQueueBytes[rawKey];
			this.documentConnectionsEstablished.delete(rawKey);
		});

		connection.onTokenSyncCallback(async (payload) => {
			try {
				return await this.hooks(
					"onTokenSync",
					{
						...hookPayload,
						...payload,
						document,
						connection,
						documentName,
					},
					(contextAdditions: Partial<Context>) => {
						hookPayload.context = {
							...hookPayload.context,
							...contextAdditions,
						};
					},
				);
			} catch (err: any) {
				console.error(err);
				const error = { ...Unauthorized, ...err };
				connection.close({ code: error.code, reason: error.reason });
			}
		});

		this.documentConnections[rawKey] = connection;
		connection.sendCurrentAwareness();

		// If the WebSocket has already disconnected (wow, that was fast) – then
		// immediately call close to cleanup the connection and document in memory.
		if (
			this.websocket.readyState === WsReadyStates.Closing ||
			this.websocket.readyState === WsReadyStates.Closed
		) {
			this.close();
			return;
		}

		// Drain queued messages to the Connection. Once drained, the buffered
		// data is no longer needed (subsequent messages route straight to the
		// Connection), so release it and stop counting it against the queue
		// limits.
		this.incomingMessageQueue[rawKey]?.forEach((input) => {
			connection.handleMessage(input);
		});
		delete this.incomingMessageQueue[rawKey];
		delete this.incomingMessageQueueBytes[rawKey];

		await this.hooks("connected", {
			...hookPayload,
			documentName,
			context: hookPayload.context,
			connection,
		});
	};

	// This listener handles authentication messages and queues everything else.
	private handleQueueingMessage = async (data: Uint8Array, rawKey: string, documentName: string) => {
		try {
			const tmpMsg = new SocketIncomingMessage(data);

			decoding.readVarString(tmpMsg.decoder); // skip the message address (already extracted)
			const type = decoding.readVarUint(tmpMsg.decoder);

			if (
				!(
					type === MessageType.Auth &&
					!this.documentConnectionsEstablished.has(rawKey)
				)
			) {
				// Bound the amount of data buffered before authentication. An
				// unauthenticated client must not be able to grow this queue without
				// limit (GHSA-xwhh-v746-pj9m).
				const queuedBytes = this.getQueuedBytes();
				const queuedMessages = this.getQueuedMessageCount();
				const exceedsBytes =
					queuedBytes + data.byteLength > this.maxUnauthenticatedQueueSize;
				const exceedsMessages =
					queuedMessages + 1 > this.maxUnauthenticatedQueueMessages;

				if (exceedsBytes || exceedsMessages) {
					console.warn(
						exceedsBytes
							? `Hocuspocus: closing connection ${this.socketId}: unauthenticated message queue size limit exceeded for "${documentName}" (${queuedBytes + data.byteLength} > maxUnauthenticatedQueueSize ${this.maxUnauthenticatedQueueSize} bytes).`
							: `Hocuspocus: closing connection ${this.socketId}: unauthenticated message queue length limit exceeded for "${documentName}" (${queuedMessages + 1} > maxUnauthenticatedQueueMessages ${this.maxUnauthenticatedQueueMessages}).`,
					);
					this.terminate(ResetConnection);
					return;
				}

				this.incomingMessageQueue[rawKey].push(data);
				this.incomingMessageQueueBytes[rawKey] =
					(this.incomingMessageQueueBytes[rawKey] ?? 0) + data.byteLength;
				return;
			}

			// Okay, we've got the authentication message we're waiting for:
			this.documentConnectionsEstablished.add(rawKey);

			// The 2nd integer contains the submessage type
			// which will always be authentication when sent from client -> server
			decoding.readVarUint(tmpMsg.decoder);
			const token = decoding.readVarString(tmpMsg.decoder);

			// Try to read providerVersion (new protocol field)
			let providerVersion: string | null = null;
			if (decoding.hasContent(tmpMsg.decoder)) {
				providerVersion = decoding.readVarString(tmpMsg.decoder);
			}

			// Extract sessionId from the rawKey (documentName\0sessionId) if present
			const sepIdx = rawKey.indexOf('\0');
			const sessionId = sepIdx === -1 ? null : rawKey.substring(sepIdx + 1);

			// Response uses rawKey so session-aware clients can route correctly
			const responseAddress = rawKey;

			const hookPayload = this.hookPayloads[rawKey];

			try {
				hookPayload.providerVersion = providerVersion;

				await this.hooks(
					"onConnect",
					{ ...hookPayload, documentName },
					(contextAdditions: Partial<Context>) => {
						hookPayload.context = {
							...hookPayload.context,
							...contextAdditions,
						};
					},
				);

				await this.hooks(
					"onAuthenticate",
					{
						token,
						...hookPayload,
						documentName,
					},
					(contextAdditions: Partial<Context>) => {
						hookPayload.context = {
							...hookPayload.context,
							...contextAdditions,
						};
					},
				);
				// The connection was closed (or this document reset) while the hooks
				// were running. Its state is gone, so there is nothing to set up.
				if (this.hookPayloads[rawKey] !== hookPayload) {
					return;
				}

				// All `onAuthenticate` hooks passed.
				hookPayload.connectionConfig.isAuthenticated = true;
				if (!this.hasAuthenticated) {
					this.touch();
				}
				this.hasAuthenticated = true;

				// From now on only the idle timeout applies, so check at its cadence
				// instead of the (possibly much shorter) authentication deadline.
				if (!this.terminated) {
					clearInterval(this.pingInterval);
					this.pingInterval = setInterval(this.check, this.timeout);
				}

				// Let the client know that authentication was successful.
				const message = new OutgoingMessage(responseAddress).writeAuthenticated(
					hookPayload.connectionConfig.readOnly,
				);

				this.websocket.send(message.toUint8Array());

				// Time to actually establish the connection.
				await this.setUpNewConnection(rawKey, documentName, sessionId, hookPayload);
			} catch (err: any) {
				// Same as above: a closed connection has nobody to tell, and its
				// state is already gone.
				if (this.hookPayloads[rawKey] !== hookPayload) {
					return;
				}

				const error = err || Forbidden;
				const message = new OutgoingMessage(responseAddress).writePermissionDenied(
					error.reason ?? "permission-denied",
				);

				this.websocket.send(message.toUint8Array());

				// Clean up all state for this document so a retry is treated
				// as a fresh first connection attempt.
				this.documentConnectionsEstablished.delete(rawKey);
				delete this.hookPayloads[rawKey];
				delete this.incomingMessageQueue[rawKey];
				delete this.incomingMessageQueueBytes[rawKey];
			}

			// Catch errors due to failed decoding of data
		} catch (error) {
			console.error(error);
			this.websocket.close(ResetConnection.code, ResetConnection.reason);
		}
	};

	/**
	 * Handle an incoming WebSocket message. Call this from your integration
	 * when the WebSocket receives a binary message.
	 */
	handleMessage = (data: Uint8Array) => {
		// Ignore anything that arrives after we've decided to tear the connection
		// down (e.g. frames that were already in flight when a limit was breached).
		if (this.terminated) {
			return;
		}

		this.lastMessageReceivedAt = Date.now();

		try {
			const tmpMsg = new SocketIncomingMessage(data);

			const rawKey = decoding.readVarString(tmpMsg.decoder);

			// Extract the plain documentName (the raw key may be documentName\0sessionId)
			const sepIdx = rawKey.indexOf('\0');
			const documentName = sepIdx === -1 ? rawKey : rawKey.substring(0, sepIdx);

			// Look up by rawKey first (session-aware providers), then fall back
			// to plain documentName for backward compatibility with old providers
			const connection = this.documentConnections[rawKey]
				?? this.documentConnections[documentName];
			if (connection) {
				connection.handleMessage(data);
				return;
			}

			const isFirst = this.incomingMessageQueue[rawKey] === undefined;
			if (isFirst) {
				// Cap the number of documents a single connection can open before
				// authenticating any of them. Each pending document allocates its own
				// queue and hook payload, so this prevents memory amplification by
				// fanning out across many document names (GHSA-xwhh-v746-pj9m).
				if (this.getPendingDocumentCount() >= this.maxPendingDocuments) {
					console.warn(
						`Hocuspocus: closing connection ${this.socketId}: too many pending unauthenticated documents (maxPendingDocuments ${this.maxPendingDocuments}). Last requested document: "${documentName}".`,
					);
					this.terminate(ResetConnection);
					return;
				}

				this.incomingMessageQueue[rawKey] = [];
				if (this.hookPayloads[rawKey]) {
					throw new Error("first message, but hookPayloads exists");
				}

				this.hookPayloads[rawKey] = {
					instance: this.documentProvider as Hocuspocus,
					request: this.request,
					connectionConfig: {
						readOnly: false,
						isAuthenticated: false,
					},
					requestHeaders: this.request.headers,
					requestParameters: getParameters(this.request),
					socketId: this.socketId,
					context: {
						...this.defaultContext,
					},
					providerVersion: null as string | null,
				};
			}

			this.handleQueueingMessage(data, rawKey, documentName);
		} catch (closeError) {
			// catch is needed in case an invalid payload crashes the parsing of the Uint8Array
			console.error(closeError);
			this.websocket.close(Unauthorized.code, Unauthorized.reason);
		}
	};
}
