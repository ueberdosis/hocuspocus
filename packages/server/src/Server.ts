import type {
	Server as HTTPServer,
	IncomingMessage,
	ServerResponse,
} from "node:http";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import type { ListenOptions } from "node:net";
import crossws from "crossws/adapters/node";
import kleur from "kleur";
import meta from "../package.json" assert { type: "json" };
import { Hocuspocus, defaultConfiguration } from "./Hocuspocus.ts";
import type { Configuration, WebSocketLike, onListenPayload } from "./types.ts";

export interface ServerConfiguration<Context = any>
	extends Configuration<Context> {
	port?: number;
	address?: string;
	stopOnSignals?: boolean;
	/**
	 * Options passed to the underlying WebSocket server (ws).
	 * Supports all ws ServerOptions, e.g. { maxPayload: 1024 * 1024 }.
	 * These apply before authentication, so lower `maxPayload`,
	 * `maxFragments` and `maxBufferedChunks` to limit how much memory a
	 * single unauthenticated connection can make the server buffer.
	 */
	websocketOptions?: Record<string, any>;
}

export const defaultServerConfiguration = {
	port: 80,
	stopOnSignals: true,
};

export class Server<Context = any> {
	httpServer: HTTPServer;

	private crossws: ReturnType<typeof crossws>;

	hocuspocus: Hocuspocus<Context>;

	configuration: ServerConfiguration<Context> = {
		...defaultConfiguration,
		...defaultServerConfiguration,
		extensions: [],
	};

	constructor(configuration?: Partial<ServerConfiguration<Context>>) {
		if (configuration) {
			this.configuration = {
				...this.configuration,
				...configuration,
			};
		}

		this.hocuspocus = new Hocuspocus(this.configuration);
		this.hocuspocus.server = this;

		this.httpServer = createServer(this.requestHandler);
		this.crossws = crossws({
			serverOptions: this.configuration.websocketOptions,
			hooks: {
				open: (peer) => {
					const clientConnection = this.hocuspocus.handleConnection(
						peer.websocket as unknown as WebSocketLike,
						peer.request as Request,
					);
					(peer as any)._hocuspocus = clientConnection;

					// Count WebSocket pongs as connection activity: crossws filters
					// its own heartbeat pongs out of its pong hook, so listen on the
					// raw socket instead. Otherwise a healthy client that sends no
					// messages (e.g. awareness disabled) hits the idle timeout.
					(
						peer.websocket as unknown as {
							on?: (event: string, listener: () => void) => void;
						}
					).on?.("pong", () => {
						clientConnection.touch();
					});
				},
				message: (peer, message) => {
					(peer as any)._hocuspocus?.handleMessage(message.uint8Array());
				},
				close: (peer, event) => {
					(peer as any)._hocuspocus?.handleClose({
						code: event.code,
						reason: event.reason,
					});
				},
				error: (peer, error) => {
					console.error("WebSocket error for peer:", peer.id);
					console.error(error);
				},
			},
		});

		this.setupHttpUpgrade();
	}

	private setupHttpUpgrade = () => {
		this.httpServer.on("upgrade", async (request, socket, head) => {
			try {
				await this.hocuspocus.hooks("onUpgrade", {
					request,
					socket,
					head,
					instance: this.hocuspocus,
				});

				// Let crossws handle the WebSocket upgrade
				this.crossws.handleUpgrade(request, socket, head);
			} catch (error) {
				// if a hook rejects and the error is empty, do nothing
				// this is only meant to prevent later hooks and the
				// default handler to do something. if a error is present
				// just rethrow it
				if (error) {
					throw error;
				}
			}
		});
	};

	requestHandler = async (
		request: IncomingMessage,
		response: ServerResponse,
	) => {
		try {
			await this.hocuspocus.hooks("onRequest", {
				request,
				response,
				instance: this.hocuspocus,
			});

			// default response if all prior hooks don't interfere
			response.writeHead(200, { "Content-Type": "text/plain" });
			response.end("Welcome to Hocuspocus!");
		} catch (error) {
			// if a hook rejects and the error is empty, do nothing
			// this is only meant to prevent later hooks and the
			// default handler to do something. if a error is present
			// just rethrow it
			if (error) {
				throw error;
			}
		}
	};

	async listen(
		port?: number,
		callback: any = null,
	): Promise<Hocuspocus<Context>> {
		if (port) {
			this.configuration.port = port;
		}

		if (typeof callback === "function") {
			this.hocuspocus.configuration.extensions.push({
				onListen: callback,
			});
		}

		if (this.configuration.stopOnSignals) {
			const signalHandler = async () => {
				await this.destroy();
				process.exit(0);
			};

			process.on("SIGINT", signalHandler);
			process.on("SIGQUIT", signalHandler);
			process.on("SIGTERM", signalHandler);
		}
		// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
		return new Promise((resolve: Function, reject: Function) => {
			const listenOptions: ListenOptions = {
				port: this.configuration.port,
				host: this.configuration.address,
			};

			this.httpServer.listen(
				listenOptions,
				async () => {
					if (
						!this.configuration.quiet &&
						String(process.env.NODE_ENV) !== "testing"
					) {
						this.showStartScreen();
					}

					const onListenPayload = {
						instance: this.hocuspocus,
						configuration: this.configuration,
						port: this.address.port,
					} as onListenPayload;

					try {
						await this.hocuspocus.hooks("onListen", onListenPayload);
						resolve(this.hocuspocus);
					} catch (e) {
						reject(e);
					}
				},
			);
		});
	}

	get address(): AddressInfo {
		return (this.httpServer.address() || {
			port: this.configuration.port,
			address: this.configuration.address ?? "0.0.0.0",
			family: "IPv4",
		}) as AddressInfo;
	}

	private destroyPromise?: Promise<void>;

	async destroy(): Promise<void> {
		// Guard against multiple shutdowns (e.g. repeated SIGINT signals).
		// Subsequent callers await the same in-flight shutdown rather than
		// re-running close hooks on already-closed resources.
		this.destroyPromise ??= this.runDestroy();

		return this.destroyPromise;
	}

	private async runDestroy(): Promise<void> {
		// From now on, a document whose store fails is unloaded, so the wait
		// below for all documents to unload can end.
		this.hocuspocus.isShuttingDown = true;

		await new Promise<void>((resolve) => {
			this.httpServer.close();

			const resolveWhenIdle = () => {
				if (
					this.hocuspocus.getDocumentsCount() !== 0 ||
					this.hocuspocus.loadingDocuments.size !== 0
				) {
					return;
				}

				const unloading = [...this.hocuspocus.unloadingDocuments.values()];
				if (unloading.length > 0) {
					void Promise.allSettled(unloading).then(resolveWhenIdle);
					return;
				}

				resolve();
			};

			try {
				// Run before user unload hooks: if one rejects, hook iteration stops,
				// while the pending-unload guard still prevents premature completion.
				this.configuration.extensions.unshift({
					async afterUnloadDocument() {
						resolveWhenIdle();
					},
				});

				// Close all existing connections - this will trigger the close hook
				// A document whose last store failed has no connection to close and
				// no store to flush, so store it once more before it can unload.
				this.hocuspocus.retryFailedStores();

				this.hocuspocus.closeConnections();

				// Flush any remaining debounced stores so documents unload
				// promptly, even when unloadImmediately is false.
				this.hocuspocus.flushPendingStores();

				// createDocument rejects new loads during shutdown, so this snapshot
				// includes every load that can still be in flight. Let them settle first:
				// a load that completes for a closed socket is unloaded again, which
				// resolves through afterUnloadDocument.
				Promise.allSettled(this.hocuspocus.loadingDocuments.values()).then(
					resolveWhenIdle,
				);
			} catch (error) {
				console.error(error);
			}
		});

		await this.hocuspocus.hooks("onDestroy", { instance: this.hocuspocus });
	}

	get URL(): string {
		return `${this.configuration.address ?? "0.0.0.0"}:${this.address.port}`;
	}

	get webSocketURL(): string {
		return `ws://${this.URL}`;
	}

	get httpURL(): string {
		return `http://${this.URL}`;
	}

	private showStartScreen() {
		const name = this.configuration.name ? ` (${this.configuration.name})` : "";

		console.log();
		console.log(
			`  ${kleur.cyan(`Hocuspocus v${meta.version}${name}`)}${kleur.green(" running at:")}`,
		);
		console.log();

		console.log(`  > HTTP: ${kleur.cyan(`${this.httpURL}`)}`);
		console.log(`  > WebSocket: ${this.webSocketURL}`);

		const extensions = this.configuration?.extensions
			.map((extension) => {
				return extension.extensionName ?? extension.constructor?.name;
			})
			.filter((name) => name)
			.filter((name) => name !== "Object");

		if (!extensions.length) {
			return;
		}

		console.log();
		console.log("  Extensions:");

		extensions.forEach((name) => {
			console.log(`  - ${name}`);
		});

		console.log();
		console.log(`  ${kleur.green("Ready.")}`);
		console.log();
	}
}
