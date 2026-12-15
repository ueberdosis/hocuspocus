import {
	HocuspocusProvider,
	HocuspocusProviderWebsocket,
} from "@hocuspocus/provider";
import { Hocuspocus } from "@hocuspocus/server";
import test, { type ExecutionContext } from "ava";
// @ts-expect-error -- ws ships no type declarations.
import { WebSocketServer } from "ws";
import { newHocuspocus, sleep } from "../utils/index.ts";

// Runs Hocuspocus behind its own WebSocket server, without the Server class,
// the way the Bun and Deno integrations do.
async function listen(t: ExecutionContext, hocuspocus: Hocuspocus) {
	const wss = new WebSocketServer({ port: 0, host: "127.0.0.1" });
	await new Promise((resolve) => wss.once("listening", resolve));

	wss.on("connection", (socket: any, request: any) => {
		const connection = hocuspocus.handleConnection(
			socket,
			new Request(`http://127.0.0.1${request.url}`),
		);
		socket.on("message", (data: Buffer) => {
			connection.handleMessage(new Uint8Array(data));
		});
		socket.on("close", (code: number, reason: Buffer) => {
			connection.handleClose({ code, reason: reason.toString() });
		});
	});

	t.teardown(() => wss.close());

	return `ws://127.0.0.1:${wss.address().port}`;
}

test("destroy without a Server stores pending changes, unloads all documents and runs onDestroy", async (t) => {
	const stored: string[] = [];
	let destroyed = 0;

	const hocuspocus = new Hocuspocus({
		// Long enough that only destroy() can trigger the store.
		debounce: 60_000,
		maxDebounce: 60_000,
		unloadImmediately: false,
		async onStoreDocument({ document }) {
			stored.push(document.getArray<string>("foo").toArray().join());
		},
		async onDestroy() {
			destroyed += 1;
		},
	});

	const websocketProvider = new HocuspocusProviderWebsocket({
		url: await listen(t, hocuspocus),
	});
	t.teardown(() => websocketProvider.destroy());

	const provider = new HocuspocusProvider({
		websocketProvider,
		name: "hocuspocus-destroy",
	});
	provider.attach();
	t.teardown(() => provider.destroy());

	await new Promise<void>((resolve) => provider.on("synced", () => resolve()));
	provider.document.getArray("foo").insert(0, ["bar"]);
	await sleep(100);

	t.deepEqual(stored, []);
	t.is(hocuspocus.getDocumentsCount(), 1);

	await hocuspocus.destroy();

	t.deepEqual(stored, ["bar"]);
	t.is(hocuspocus.getDocumentsCount(), 0);
	t.is(destroyed, 1);
});

test("Hocuspocus.destroy only runs once when called multiple times", async (t) => {
	let destroyed = 0;

	const hocuspocus = new Hocuspocus({
		async onDestroy() {
			destroyed += 1;
		},
	});

	await Promise.all([hocuspocus.destroy(), hocuspocus.destroy()]);
	await hocuspocus.destroy();

	t.is(destroyed, 1);
});

test("Server.destroy and Hocuspocus.destroy share one shutdown", async (t) => {
	let destroyed = 0;

	const hocuspocus = await newHocuspocus(t, {
		async onDestroy() {
			destroyed += 1;
		},
	});

	await Promise.all([hocuspocus.server!.destroy(), hocuspocus.destroy()]);

	t.is(destroyed, 1);
});
