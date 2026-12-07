import { Redis } from "@hocuspocus/extension-redis";
import test from "ava";
import * as Y from "yjs";
import {
	newHocuspocus,
	redisConnectionSettings,
	sleep,
} from "../utils/index.ts";
import { retryableAssertion } from "../utils/retryableAssertion.ts";

// Long enough that waiting for it cannot be mistaken for ordinary latency.
const disconnectDelay = 3000;

const newRedisServer = (t: any, prefix: string) =>
	newHocuspocus(t, {
		extensions: [
			new Redis({
				...redisConnectionSettings,
				prefix,
				disconnectDelay,
			}),
		],
	});

test("does not delay a direct connection when no other instance has the document", async (t) => {
	const server = await newRedisServer(
		t,
		`extension-redis/disconnectDelay-solo-${crypto.randomUUID()}`,
	);

	const direct = await server.openDirectConnection("solo-doc");
	await direct.transact((doc) => {
		doc.getMap("config").set("foo", "bar");
	});

	const start = Date.now();
	await direct.disconnect();
	await retryableAssertion(t, (tt) => {
		tt.false(server.documents.has("solo-doc"));
	});

	t.true(
		Date.now() - start < disconnectDelay,
		"the store and the unload should not wait for absent peers",
	);
});

test("keeps the delay while this instance's subscriber is disconnected", async (t) => {
	const redis = new Redis({
		...redisConnectionSettings,
		prefix: `extension-redis/disconnectDelay-offline-${crypto.randomUUID()}`,
		disconnectDelay,
	});
	const server = await newHocuspocus(t, { extensions: [redis] });

	const direct = await server.openDirectConnection("offline-doc");
	await direct.transact((doc) => {
		doc.getMap("config").set("foo", "bar");
	});

	// Our own subscription is then missing from the subscriber count, so the
	// count cannot rule out a peer.
	redis.sub.disconnect();

	const start = Date.now();
	await direct.disconnect();

	t.true(Date.now() - start >= disconnectDelay);
});

test("does not wait longer than the delay when the subscriber count does not answer", async (t) => {
	const shortDelay = 500;
	const redis = new Redis({
		...redisConnectionSettings,
		prefix: `extension-redis/disconnectDelay-hanging-${crypto.randomUUID()}`,
		disconnectDelay: shortDelay,
	});
	const server = await newHocuspocus(t, { extensions: [redis] });

	const direct = await server.openDirectConnection("hanging-doc");
	await direct.transact((doc) => {
		doc.getMap("config").set("foo", "bar");
	});

	// A PUBSUB NUMSUB that never returns, e.g. queued while Redis reconnects.
	(redis.pub as any).pubsub = () => new Promise(() => {});

	const start = Date.now();
	await direct.disconnect();
	await retryableAssertion(t, (tt) => {
		tt.false(server.documents.has("hanging-doc"));
	});

	// One delay for the store and one for the unload, as without the check.
	t.true(Date.now() - start < 2 * shortDelay + 1000);
});

test("delays a direct connection until another instance that has the document syncs", async (t) => {
	const prefix = `extension-redis/disconnectDelay-peer-${crypto.randomUUID()}`;
	const server = await newRedisServer(t, prefix);
	const anotherServer = await newRedisServer(t, prefix);

	const held = await anotherServer.openDirectConnection("shared-doc");

	const direct = await server.openDirectConnection("shared-doc");
	await direct.transact((doc) => {
		doc.getMap("config").set("foo", "bar");
	});

	const start = Date.now();
	await direct.disconnect();

	// The store waits for the peer once...
	t.true(Date.now() - start >= disconnectDelay);
	t.is(
		anotherServer.documents.get("shared-doc")?.getMap("config").get("foo"),
		"bar",
	);

	// ...and the unload waits again.
	await retryableAssertion(t, (tt) => {
		tt.false(server.documents.has("shared-doc"));
	});
	t.true(Date.now() - start >= 2 * disconnectDelay);

	await held.disconnect();
});

test("storeDelay: 0 removes the store wait but keeps the unload delay", async (t) => {
	const prefix = `extension-redis/disconnectDelay-storeDelay-${crypto.randomUUID()}`;
	let storedAt: number | undefined;
	let unloadedAt: number | undefined;
	const newServer = (hooks = {}) =>
		newHocuspocus(t, {
			extensions: [
				new Redis({
					...redisConnectionSettings,
					prefix,
					disconnectDelay,
					storeDelay: 0,
				}),
			],
			...hooks,
		});
	// Configuration hooks run after the extensions', so storedAt is when the
	// Redis store wait is over.
	const server = await newServer({
		afterStoreDocument: async () => {
			storedAt = Date.now();
		},
		afterUnloadDocument: async () => {
			unloadedAt = Date.now();
		},
	});
	const anotherServer = await newServer();

	const held = await anotherServer.openDirectConnection("shared-doc");

	const direct = await server.openDirectConnection("shared-doc");
	await direct.transact((doc) => {
		doc.getMap("config").set("foo", "bar");
	});

	const start = Date.now();
	// disconnect() unloads right away by default, so it still waits for the
	// unload, but no longer for the store first.
	await direct.disconnect();

	// The store no longer waits for the peer...
	t.true((storedAt as number) - start < 1000);

	// ...which still receives the change...
	await retryableAssertion(t, (tt) => {
		tt.is(
			anotherServer.documents.get("shared-doc")?.getMap("config").get("foo"),
			"bar",
		);
	});

	// ...and the unload still waits. Measured from start, not storedAt: the
	// timer counts from the event loop's cached time, which can be a few ms
	// behind storedAt.
	t.false(server.documents.has("shared-doc"));
	t.true((unloadedAt as number) - start >= disconnectDelay);

	await held.disconnect();
});

test("does not lose a write to an instance that is loading the document concurrently", async (t) => {
	const prefix = `extension-redis/disconnectDelay-loading-${crypto.randomUUID()}`;
	// Persistence that overwrites the stored state, like extension-database.
	const storage = new Map<string, Uint8Array>();

	const newServer = (loadDuration: number) =>
		newHocuspocus(t, {
			extensions: [
				new Redis({
					...redisConnectionSettings,
					prefix,
					disconnectDelay,
				}),
			],
			async onLoadDocument({ document, documentName }) {
				const state = storage.get(documentName);
				await sleep(loadDuration);
				if (state) {
					Y.applyUpdate(document, state);
				}
				return document;
			},
			async onStoreDocument({ document, documentName }) {
				storage.set(documentName, Y.encodeStateAsUpdate(document));
			},
		});

	const server = await newServer(0);
	const loadingServer = await newServer(300);

	// The loading server reads the (still empty) storage now, but only finishes
	// loading 300 ms later.
	const loading = loadingServer.openDirectConnection("loading-doc");
	await sleep(50);

	// Meanwhile a write is stored and the document unloaded again.
	const direct = await server.openDirectConnection("loading-doc");
	await direct.transact((doc) => {
		doc.getMap("config").set("foo", "bar");
	});
	await direct.disconnect();

	const loaded = await loading;
	t.is(
		loadingServer.documents.get("loading-doc")?.getMap("config").get("foo"),
		"bar",
	);

	// Its store must not drop the write.
	await loaded.disconnect();
	const stored = new Y.Doc();
	Y.applyUpdate(stored, storage.get("loading-doc") as Uint8Array);
	t.is(stored.getMap("config").get("foo"), "bar");
});
