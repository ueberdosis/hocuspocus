import test from "ava";
import type { HocuspocusProvider } from "@hocuspocus/provider";
import { newHocuspocus, newHocuspocusProvider } from "../utils/index.ts";
import { retryableAssertion } from "../utils/retryableAssertion.ts";

const DOCUMENT_NAME = "awareness-bfcache";

const stateOf = (provider: HocuspocusProvider, clientID: number) =>
	provider.awareness?.getStates().get(clientID);

// The event a browser hands to a `pageshow` listener.
const pageShow = (persisted: boolean) => ({ persisted }) as PageTransitionEvent;

const synced = (provider: HocuspocusProvider) =>
	new Promise((resolve) => provider.on("synced", () => resolve("done")));

test("restores the local awareness state after a bfcache restore", async (t) => {
	const server = await newHocuspocus(t);

	const first = newHocuspocusProvider(t, server, { name: DOCUMENT_NAME });
	const second = newHocuspocusProvider(t, server, { name: DOCUMENT_NAME });

	await synced(second);

	const clientID = first.document.clientID;
	first.setAwarenessField("cursor", 7);

	await retryableAssertion(t, (tt) => {
		tt.is(stateOf(second, clientID)?.cursor, 7);
	});

	// The page is stored in the back/forward cache.
	first.pageHide();

	t.is(first.awareness?.getLocalState(), null);
	await retryableAssertion(t, (tt) => {
		tt.is(stateOf(second, clientID), undefined);
	});

	// The browser restores the page from the cache.
	first.pageShow(pageShow(true));

	t.is(first.awareness?.getLocalState()?.cursor, 7);
	await retryableAssertion(t, (tt) => {
		tt.is(stateOf(second, clientID)?.cursor, 7);
	});
});

test("does not restore the local awareness state on a regular page show", async (t) => {
	const server = await newHocuspocus(t);
	const provider = newHocuspocusProvider(t, server, { name: DOCUMENT_NAME });

	await synced(provider);

	provider.setAwarenessField("cursor", 7);
	provider.pageHide();

	t.is(provider.awareness?.getLocalState(), null);

	// Without a cached page there is nothing to restore.
	provider.pageShow(pageShow(false));

	t.is(provider.awareness?.getLocalState(), null);
});

test("sends the restored awareness state without waiting for the flush window", async (t) => {
	const server = await newHocuspocus(t);
	let awarenessMessages = 0;

	const provider = newHocuspocusProvider(t, server, {
		name: DOCUMENT_NAME,
		flushDelay: 1000,
		onOutgoingMessage({ message }) {
			if (message.description === "Awareness states update") {
				awarenessMessages += 1;
			}
		},
	});

	await synced(provider);

	provider.setAwarenessField("cursor", 7);
	provider.pageHide();
	awarenessMessages = 0;

	provider.pageShow(pageShow(true));

	// The batch window is still open, so only the explicit flush can have sent it.
	t.is(awarenessMessages, 1);
});

test("keeps the saved state when several providers share an awareness", async (t) => {
	const server = await newHocuspocus(t);

	const first = newHocuspocusProvider(t, server, { name: DOCUMENT_NAME });
	const second = newHocuspocusProvider(t, server, {
		name: DOCUMENT_NAME,
		document: first.document,
		awareness: first.awareness,
	});

	await synced(second);

	first.setAwarenessField("cursor", 7);

	// Both providers receive the pagehide event and remove the state in turn.
	first.pageHide();
	second.pageHide();

	first.pageShow(pageShow(true));
	second.pageShow(pageShow(true));

	t.is(first.awareness?.getLocalState()?.cursor, 7);
});
