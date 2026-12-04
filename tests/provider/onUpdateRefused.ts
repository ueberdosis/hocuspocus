import test from "ava";
import { newHocuspocus, newHocuspocusProvider, sleep } from "../utils/index.ts";
import { retryableAssertion } from "../utils/retryableAssertion.ts";

test("emits updateRefused when the server refuses an update on a read-only connection", async (t) => {
	const server = await newHocuspocus(t, {
		async onAuthenticate({ connectionConfig }) {
			connectionConfig.readOnly = true;
		},
	});

	let callbackCalls = 0;
	let eventCalls = 0;

	const provider = newHocuspocusProvider(t, server, {
		token: "readonly",
		onUpdateRefused() {
			callbackCalls += 1;
		},
	});

	provider.on("updateRefused", () => {
		eventCalls += 1;
	});

	await new Promise<void>((resolve) => {
		provider.on("synced", () => resolve());
	});

	provider.document.getMap("test").set("foo", "bar");

	await retryableAssertion(t, (tt) => {
		tt.is(callbackCalls, 1);
		tt.is(eventCalls, 1);
	});

	t.is(provider.hasUnsyncedChanges, true);
});

test("does not emit updateRefused when the server applies an update on a read-write connection", async (t) => {
	const server = await newHocuspocus(t);

	let refusedCalls = 0;

	const provider = newHocuspocusProvider(t, server, {
		onUpdateRefused() {
			refusedCalls += 1;
		},
	});

	provider.on("updateRefused", () => {
		refusedCalls += 1;
	});

	await new Promise<void>((resolve) => {
		provider.on("synced", () => resolve());
	});

	provider.document.getMap("test").set("foo", "bar");

	await retryableAssertion(t, (tt) => {
		tt.is(provider.hasUnsyncedChanges, false);
	});

	await sleep(100);
	t.is(refusedCalls, 0);
});
