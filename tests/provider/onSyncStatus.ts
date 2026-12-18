import test from "ava";
import * as Y from "yjs";
import { newHocuspocus, newHocuspocusProvider } from "../utils/index.ts";
import { retryableAssertion } from "../utils/retryableAssertion.ts";

test("emits syncStatus with applied: true when a read-write update is applied", async (t) => {
	const server = await newHocuspocus(t);
	const provider = newHocuspocusProvider(t, server);

	await new Promise<void>((resolve) => {
		provider.on("synced", () => resolve());
	});

	const statuses: { applied: boolean; hasUnsyncedChanges: boolean }[] = [];
	provider.on("syncStatus", ({ applied }: { applied: boolean }) => {
		statuses.push({ applied, hasUnsyncedChanges: provider.hasUnsyncedChanges });
	});

	provider.document.getText("text").insert(0, "Hello");

	await retryableAssertion(t, (tt) => {
		tt.true(statuses.some((s) => s.applied && !s.hasUnsyncedChanges));
	});
});

test("emits syncStatus with applied: false when a read-only update is refused", async (t) => {
	const server = await newHocuspocus(t, {
		async onAuthenticate({ connectionConfig }) {
			connectionConfig.readOnly = true;
		},
	});

	const provider = newHocuspocusProvider(t, server, { token: "readonly" });

	await new Promise<void>((resolve) => {
		provider.on("synced", () => resolve());
	});

	const statuses: boolean[] = [];
	provider.on("syncStatus", ({ applied }: { applied: boolean }) => {
		statuses.push(applied);
	});

	provider.document.getText("text").insert(0, "Hello");

	await retryableAssertion(t, (tt) => {
		tt.true(statuses.includes(false));
	});

	t.is(provider.hasUnsyncedChanges, true);
});

test("emits syncStatus with applied: false when initial document changes are refused on a read-only connection", async (t) => {
	const server = await newHocuspocus(t, {
		async onAuthenticate({ connectionConfig }) {
			connectionConfig.readOnly = true;
		},
	});

	const document = new Y.Doc();
	document.getMap("test").set("foo", "bar");

	const statuses: boolean[] = [];
	const provider = newHocuspocusProvider(t, server, {
		document,
		token: "readonly",
		onSyncStatus({ applied }) {
			statuses.push(applied);
		},
	});

	await retryableAssertion(t, (tt) => {
		tt.deepEqual(statuses, [false]);
	});

	t.is(provider.hasUnsyncedChanges, true);
});

test("executes the onSyncStatus configuration callback", async (t) => {
	const server = await newHocuspocus(t, {
		async onAuthenticate({ token, connectionConfig }) {
			connectionConfig.readOnly = token === "readonly";
		},
	});

	const statuses: boolean[] = [];
	const provider = newHocuspocusProvider(t, server, {
		token: "readonly",
		onSyncStatus({ applied }) {
			statuses.push(applied);
		},
	});

	await retryableAssertion(t, (tt) => {
		tt.deepEqual(statuses, [true]);
	});

	provider.document.getText("text").insert(0, "Hello");

	await retryableAssertion(t, (tt) => {
		tt.deepEqual(statuses, [true, false]);
	});
});
