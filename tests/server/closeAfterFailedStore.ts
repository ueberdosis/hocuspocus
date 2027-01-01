import type { HocuspocusProvider } from "@hocuspocus/provider";
import type { Hocuspocus } from "@hocuspocus/server";
import test, { type ExecutionContext } from "ava";
import { newHocuspocus, newHocuspocusProvider, sleep } from "../utils/index.ts";
import { retryableAssertion } from "../utils/retryableAssertion.ts";

const synced = (provider: HocuspocusProvider) =>
	new Promise<void>((resolve) => provider.on("synced", () => resolve()));

// Edits a document and waits until its store has failed. The client stays connected.
async function editUntilStoreFailed(t: ExecutionContext, server: Hocuspocus) {
	const provider = newHocuspocusProvider(t, server, { token: "secret" });
	await synced(provider);

	provider.document.getArray("foo").insert(0, ["bar"]);
	await retryableAssertion(t, (tt) => tt.is(server.failedStores.size, 1));

	return provider;
}

test("stores a document again when the last client leaves after a failed store", async (t) => {
	const stores: string[] = [];
	let storageIsAvailable = false;

	const server = await newHocuspocus(t, {
		debounce: 50,
		async onAuthenticate() {
			return { user: "alice" };
		},
		async onStoreDocument({ document, lastContext }) {
			if (!storageIsAvailable) throw new Error("storage is unavailable");

			const content = document.getArray<string>("foo").toArray().join();
			stores.push(`${lastContext.user}: ${content}`);
		},
	});

	const provider = await editUntilStoreFailed(t, server);

	storageIsAvailable = true;
	provider.configuration.websocketProvider.destroy();

	await retryableAssertion(t, (tt) => tt.is(server.getDocumentsCount(), 0));
	t.deepEqual(stores, ["alice: bar"]);
});

test("keeps the document in memory when the store fails again after the last client left", async (t) => {
	let storeAttempts = 0;

	const server = await newHocuspocus(t, {
		debounce: 50,
		async onStoreDocument() {
			storeAttempts += 1;
			throw new Error("storage is unavailable");
		},
	});

	const provider = await editUntilStoreFailed(t, server);

	provider.configuration.websocketProvider.destroy();
	await sleep(300);

	t.is(storeAttempts, 2);
	t.deepEqual(
		server.documents.get("hocuspocus-test")?.getArray("foo").toArray(),
		["bar"],
	);
});

test("with unloadImmediately: false, the store after the last client left respects debounce", async (t) => {
	const stores: unknown[][] = [];
	let storageIsAvailable = false;

	const server = await newHocuspocus(t, {
		debounce: 500,
		unloadImmediately: false,
		async onStoreDocument({ document }) {
			if (!storageIsAvailable) throw new Error("storage is unavailable");

			stores.push(document.getArray("foo").toArray());
		},
	});

	const provider = await editUntilStoreFailed(t, server);

	storageIsAvailable = true;
	provider.configuration.websocketProvider.destroy();
	await retryableAssertion(t, (tt) =>
		tt.is(
			server.documents.get("hocuspocus-test")?.getConnectionsCount() ?? 0,
			0,
		),
	);
	await sleep(100);
	t.deepEqual(stores, []);

	await retryableAssertion(t, (tt) => tt.is(server.getDocumentsCount(), 0));
	t.deepEqual(stores, [["bar"]]);
});

test("destroy stores a document whose store failed while a client is connected", async (t) => {
	const stores: unknown[][] = [];
	let storageIsAvailable = false;

	const server = await newHocuspocus(t, {
		debounce: 50,
		async onStoreDocument({ document }) {
			if (!storageIsAvailable) throw new Error("storage is unavailable");

			stores.push(document.getArray("foo").toArray());
		},
	});

	await editUntilStoreFailed(t, server);

	storageIsAvailable = true;
	await server.server!.destroy();

	t.deepEqual(stores, [["bar"]]);
});

test("with unloadImmediately: false, destroy doesn't wait for debounce to store again", async (t) => {
	t.timeout(5000);
	const stores: unknown[][] = [];
	let storageIsAvailable = false;

	const server = await newHocuspocus(t, {
		debounce: 50,
		unloadImmediately: false,
		async onStoreDocument({ document }) {
			if (!storageIsAvailable) throw new Error("storage is unavailable");

			stores.push(document.getArray("foo").toArray());
		},
	});

	await editUntilStoreFailed(t, server);

	storageIsAvailable = true;
	server.configuration.debounce = 60_000;
	server.configuration.maxDebounce = 60_000;
	await server.server!.destroy();

	t.deepEqual(stores, [["bar"]]);
});

test("keeps the document in memory when the store of a closing direct connection fails", async (t) => {
	const stores: unknown[][] = [];
	let storageIsAvailable = false;

	const server = await newHocuspocus(t, {
		async onStoreDocument({ document }) {
			if (!storageIsAvailable) throw new Error("storage is unavailable");

			stores.push(document.getArray("foo").toArray());
		},
	});

	const first = await server.openDirectConnection("hocuspocus-test");
	await first.transact((document) => {
		document.getArray("foo").insert(0, ["bar"]);
	});
	await first.disconnect();
	t.is(server.getDocumentsCount(), 1);

	// The next connection finds the change and stores it.
	storageIsAvailable = true;
	const second = await server.openDirectConnection("hocuspocus-test");
	await second.disconnect();

	t.deepEqual(stores, [["bar"]]);
	t.is(server.getDocumentsCount(), 0);
});
