import test from "ava";
import { Server } from "@hocuspocus/server";
import {
	newHocuspocusProvider,
	newHocuspocusProviderWebsocket,
	sleep,
} from "../utils/index.ts";

test("destroy only runs once when called multiple times", async (t) => {
	let destroyed = 0;

	const server = new Server({
		port: 0,
		quiet: true,
		stopOnSignals: false,
		async onDestroy() {
			destroyed += 1;
		},
	});

	t.teardown(() => server.httpServer.close());

	await server.listen();

	// Concurrent and subsequent calls (e.g. from repeated SIGINT signals)
	// must not re-run the shutdown, which would close already-closed
	// resources in extensions.
	await Promise.all([server.destroy(), server.destroy()]);
	await server.destroy();

	t.is(destroyed, 1);
});

test("destroy waits for documents that are still loading", async (t) => {
	let loadStarted: () => void = () => {};
	const started = new Promise<void>((resolve) => {
		loadStarted = resolve;
	});
	const events: string[] = [];

	const server = new Server({
		port: 0,
		quiet: true,
		stopOnSignals: false,
		async onLoadDocument() {
			loadStarted();
			await sleep(300);
			events.push("loaded");
		},
		async afterUnloadDocument() {
			events.push("unloaded");
		},
		async onDestroy() {
			events.push("destroyed");
		},
	});

	t.teardown(() => server.httpServer.close());

	const hocuspocus = await server.listen();

	const socket = newHocuspocusProviderWebsocket(t, hocuspocus, {
		onClose() {
			// Make sure it doesn’t reconnect.
			socket.disconnect();
		},
	});
	newHocuspocusProvider(t, hocuspocus, {
		name: "hocuspocus-test",
		websocketProvider: socket,
	});

	await started;
	await server.destroy();

	t.deepEqual(events, ["loaded", "unloaded", "destroyed"]);
	t.is(server.hocuspocus.getDocumentsCount(), 0);
});


test("destroy does not finish while another document is still loading", async (t) => {
	let slowLoadStarted: () => void = () => {};
	const slowStarted = new Promise<void>((resolve) => {
		slowLoadStarted = resolve;
	});
	const events: string[] = [];

	const server = new Server({
		port: 0,
		quiet: true,
		stopOnSignals: false,
		async onLoadDocument({ documentName }) {
			if (documentName !== "slow") return;

			slowLoadStarted();
			await sleep(300);
			events.push("loaded:slow");
		},
		async afterUnloadDocument({ documentName }) {
			events.push(`unloaded:${documentName}`);
		},
		async onDestroy() {
			events.push("destroyed");
		},
	});

	t.teardown(() => server.httpServer.close());

	const hocuspocus = await server.listen();
	const fastSocket = newHocuspocusProviderWebsocket(t, hocuspocus, {
		onClose() {
			fastSocket.disconnect();
		},
	});
	const fastProvider = newHocuspocusProvider(t, hocuspocus, {
		name: "fast",
		websocketProvider: fastSocket,
	});
	await new Promise((resolve) => fastProvider.on("synced", () => resolve("done")));

	const slowSocket = newHocuspocusProviderWebsocket(t, hocuspocus, {
		onClose() {
			slowSocket.disconnect();
		},
	});
	newHocuspocusProvider(t, hocuspocus, {
		name: "slow",
		websocketProvider: slowSocket,
	});

	await slowStarted;
	await server.destroy();

	t.deepEqual(events, [
		"unloaded:fast",
		"loaded:slow",
		"unloaded:slow",
		"destroyed",
	]);
	t.is(server.hocuspocus.getDocumentsCount(), 0);
});

test("destroy resolves when a direct connection opened during shutdown disconnects", async (t) => {
	let loadStarted: () => void = () => {};
	const started = new Promise<void>((resolve) => {
		loadStarted = resolve;
	});
	const events: string[] = [];

	const server = new Server({
		port: 0,
		quiet: true,
		stopOnSignals: false,
		async onLoadDocument() {
			loadStarted();
			await sleep(300);
		},
		async afterUnloadDocument() {
			events.push("unloaded");
		},
		async onDestroy() {
			events.push("destroyed");
		},
	});

	t.teardown(() => server.httpServer.close());

	const hocuspocus = await server.listen();

	const direct = hocuspocus.openDirectConnection("hocuspocus-test");
	await started;
	const destroyed = server.destroy();

	await (await direct).disconnect();
	await destroyed;

	t.deepEqual(events, ["unloaded", "destroyed"]);
	t.is(server.hocuspocus.getDocumentsCount(), 0);
});

test("destroy rejects direct connections opened after shutdown starts", async (t) => {
	let loadStarted: () => void = () => {};
	const started = new Promise<void>((resolve) => {
		loadStarted = resolve;
	});
	const events: string[] = [];

	const server = new Server({
		port: 0,
		quiet: true,
		stopOnSignals: false,
		async onLoadDocument() {
			loadStarted();
			await sleep(300);
		},
		async afterUnloadDocument({ documentName }) {
			events.push(`unloaded:${documentName}`);
		},
		async onDestroy() {
			events.push("destroyed");
		},
	});

	t.teardown(() => server.httpServer.close());

	const hocuspocus = await server.listen();
	const direct = hocuspocus.openDirectConnection("initial");
	await started;
	const destroyed = server.destroy();

	await t.throwsAsync(() => hocuspocus.openDirectConnection("late"), {
		message: "Hocuspocus is shutting down",
	});

	await (await direct).disconnect();
	await destroyed;

	t.deepEqual(events, ["unloaded:initial", "destroyed"]);
	t.is(server.hocuspocus.getDocumentsCount(), 0);
});

test("destroy resolves when afterUnloadDocument rejects", async (t) => {
	const server = new Server({
		port: 0,
		quiet: true,
		stopOnSignals: false,
		async afterUnloadDocument() {
			throw new Error("unload failure");
		},
	});

	t.teardown(() => server.httpServer.close());

	const hocuspocus = await server.listen();
	const direct = await hocuspocus.openDirectConnection("hocuspocus-test");
	const destroyed = server.destroy();

	await t.throwsAsync(() => direct.disconnect());
	await destroyed;

	t.is(server.hocuspocus.getDocumentsCount(), 0);
});
