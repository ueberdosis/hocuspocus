import test from "ava";
import * as Y from "yjs";
import { newHocuspocus, newHocuspocusProvider, sleep } from "../utils/index.ts";
import { retryableAssertion } from "../utils/retryableAssertion.ts";

// Yjs sync message types, as the beforeSync hook reports them.
const messageYjsSyncStep2 = 1;
const messageYjsUpdate = 2;

// Waits until the server has received the provider's first SyncStep2.
const waitForInitialSync = (t: any, syncTypes: number[]) =>
	retryableAssertion(t, (tt) => {
		tt.true(syncTypes.includes(messageYjsSyncStep2));
	});

const newRecordingServer = (t: any, syncTypes: number[]) =>
	newHocuspocus(t, {
		async beforeSync({ type }) {
			syncTypes.push(type);
		},
	});

test("edits made while disconnected reach the server through the SyncStep2, not as an earlier update", async (t) => {
	const syncTypes: number[] = [];
	const server = await newRecordingServer(t, syncTypes);
	const provider = newHocuspocusProvider(t, server);
	const websocket = provider.configuration.websocketProvider;

	await waitForInitialSync(t, syncTypes);
	websocket.disconnect();
	await retryableAssertion(t, (tt) => {
		tt.false(provider.synced);
	});

	provider.document.getMap("test").set("offline", "edit");
	t.true(provider.hasUnsyncedChanges);

	syncTypes.length = 0;
	websocket.connect();

	await retryableAssertion(t, (tt) => {
		tt.is(
			server.documents.get("hocuspocus-test")?.getMap("test").get("offline"),
			"edit",
		);
	});
	await retryableAssertion(t, (tt) => {
		tt.false(provider.hasUnsyncedChanges);
	});

	const syncStepTwoIndex = syncTypes.indexOf(messageYjsSyncStep2);
	t.not(syncStepTwoIndex, -1);
	t.false(
		syncTypes.slice(0, syncStepTwoIndex).includes(messageYjsUpdate),
		`update received before the SyncStep2: ${syncTypes.join(",")}`,
	);
});

test("an update queued while the socket closes is not replayed on the next connection", async (t) => {
	const syncTypes: number[] = [];
	const server = await newRecordingServer(t, syncTypes);
	const provider = newHocuspocusProvider(
		t,
		server,
		{},
		{ delay: 10, minDelay: 10, jitter: false },
	);
	const websocket = provider.configuration.websocketProvider;

	await waitForInitialSync(t, syncTypes);

	// Closing: the socket no longer sends, so the update goes to the queue.
	websocket.webSocket?.close();
	provider.document.getMap("test").set("closing", "edit");
	syncTypes.length = 0;

	await retryableAssertion(t, (tt) => {
		tt.is(
			server.documents.get("hocuspocus-test")?.getMap("test").get("closing"),
			"edit",
		);
	});
	await retryableAssertion(t, (tt) => {
		tt.false(provider.hasUnsyncedChanges);
	});

	const syncStepTwoIndex = syncTypes.indexOf(messageYjsSyncStep2);
	t.not(syncStepTwoIndex, -1);
	t.false(
		syncTypes.slice(0, syncStepTwoIndex).includes(messageYjsUpdate),
		`update received before the SyncStep2: ${syncTypes.join(",")}`,
	);
});

test("an edit made after reconnecting but before the SyncStep2 is not sent as an update and still reaches the server", async (t) => {
	const syncTypes: number[] = [];
	const server = await newRecordingServer(t, syncTypes);
	const provider = newHocuspocusProvider(t, server);
	const websocket = provider.configuration.websocketProvider;

	await waitForInitialSync(t, syncTypes);
	websocket.disconnect();
	await retryableAssertion(t, (tt) => {
		tt.false(provider.synced);
	});

	let unsyncedAfterEdit: boolean | undefined;
	const editOnOpen = () => {
		provider.off("open", editOnOpen);
		provider.document.getMap("test").set("reconnecting", "edit");
		unsyncedAfterEdit = provider.hasUnsyncedChanges;
	};
	provider.on("open", editOnOpen);

	syncTypes.length = 0;
	websocket.connect();

	await retryableAssertion(t, (tt) => {
		tt.is(
			server.documents
				.get("hocuspocus-test")
				?.getMap("test")
				.get("reconnecting"),
			"edit",
		);
	});
	await retryableAssertion(t, (tt) => {
		tt.false(provider.hasUnsyncedChanges);
	});

	t.true(unsyncedAfterEdit);
	t.false(
		syncTypes.includes(messageYjsUpdate),
		`update received on the new connection: ${syncTypes.join(",")}`,
	);
});

test("edits made after the SyncStep2 are sent as updates", async (t) => {
	const syncTypes: number[] = [];
	const server = await newRecordingServer(t, syncTypes);
	const provider = newHocuspocusProvider(t, server);

	await waitForInitialSync(t, syncTypes);

	provider.document.getMap("test").set("online", "edit");

	await retryableAssertion(t, (tt) => {
		tt.is(
			server.documents.get("hocuspocus-test")?.getMap("test").get("online"),
			"edit",
		);
	});
	t.is(syncTypes.at(-1), messageYjsUpdate);
});

test("an edit made while the SyncStep2 is being sent is sent after it as an update", async (t) => {
	const syncTypes: number[] = [];
	const server = await newRecordingServer(t, syncTypes);
	const serverHasEdit = () =>
		server.documents.get("hocuspocus-test")?.getMap("test").get("during") ===
		"edit";

	const syncedStates: boolean[] = [];
	let edited = false;
	const provider = newHocuspocusProvider(t, server, {
		awareness: null,
		onOutgoingMessage({ message }) {
			// Without awareness, the only reply the provider sends without a
			// description is its SyncStep2.
			if (message.description === undefined && !edited) {
				edited = true;
				provider.document.getMap("test").set("during", "edit");
			}
		},
		onUnsyncedChanges({ number }) {
			if (number === 0) {
				syncedStates.push(serverHasEdit());
			}
		},
	});

	await retryableAssertion(t, (tt) => {
		tt.true(edited);
		tt.false(provider.hasUnsyncedChanges);
	});
	await sleep(100);

	t.true(serverHasEdit());
	t.deepEqual(syncedStates, [true]);
	t.true(
		syncTypes.indexOf(messageYjsSyncStep2) <
			syncTypes.lastIndexOf(messageYjsUpdate),
		`sync messages received: ${syncTypes.join(",")}`,
	);
});

test("with flushDelay, an onUnsyncedChanges edit while the SyncStep2 catch-up is batched still clears unsynced changes", async (t) => {
	const server = await newHocuspocus(t);
	let editedDuringSyncStepTwo = false;
	let editedOnUnsyncedChanges = false;

	const provider = newHocuspocusProvider(t, server, {
		awareness: null,
		flushDelay: 50,
		onOutgoingMessage({ message }) {
			// Without awareness, the only reply the provider sends without a
			// description is its SyncStep2.
			if (message.description === undefined && !editedDuringSyncStepTwo) {
				editedDuringSyncStepTwo = true;
				provider.document.getMap("test").set("during", "edit");
			}
		},
		onUnsyncedChanges() {
			if (editedDuringSyncStepTwo && !editedOnUnsyncedChanges) {
				editedOnUnsyncedChanges = true;
				provider.document.getMap("test").set("callback", "edit");
			}
		},
	});

	await retryableAssertion(t, (tt) => {
		tt.is(
			server.documents.get("hocuspocus-test")?.getMap("test").get("callback"),
			"edit",
		);
	});
	await sleep(200);

	t.true(editedOnUnsyncedChanges);
	t.false(provider.hasUnsyncedChanges);
});

test("without flushDelay, an onUnsyncedChanges edit during the SyncStep2 catch-up is sent after it", async (t) => {
	// Map keys each Update message the server receives sets, in arrival order.
	const updateKeys: string[][] = [];
	const server = await newHocuspocus(t, {
		async beforeSync({ type, payload }) {
			if (type === messageYjsUpdate) {
				updateKeys.push(
					Y.decodeUpdate(payload)
						.structs.map((struct) => (struct as Y.Item).parentSub)
						.filter((key): key is string => typeof key === "string"),
				);
			}
		},
	});
	let editedDuringSyncStepTwo = false;
	let editedOnUnsyncedChanges = false;

	const provider = newHocuspocusProvider(t, server, {
		awareness: null,
		onOutgoingMessage({ message }) {
			// Without awareness, the only reply the provider sends without a
			// description is its SyncStep2.
			if (message.description === undefined && !editedDuringSyncStepTwo) {
				editedDuringSyncStepTwo = true;
				provider.document.getMap("test").set("during", "edit");
			}
		},
		onUnsyncedChanges() {
			if (editedDuringSyncStepTwo && !editedOnUnsyncedChanges) {
				editedOnUnsyncedChanges = true;
				provider.document.getMap("test").set("callback", "edit");
			}
		},
	});

	await retryableAssertion(t, (tt) => {
		tt.is(updateKeys.length, 2);
	});
	await sleep(200);

	t.deepEqual(updateKeys, [["during"], ["callback"]]);
	t.is(
		server.documents.get("hocuspocus-test")?.getMap("test").get("callback"),
		"edit",
	);
	t.false(provider.hasUnsyncedChanges);
});
