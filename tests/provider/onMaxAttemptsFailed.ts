import { HocuspocusProvider } from "@hocuspocus/provider";
import test from "ava";

// No `websocketProvider` here on purpose: the provider creates its own socket
// from `url`, and the retry options and `onMaxAttemptsFailed` have to reach it.
// This file also checks that these options type-check on HocuspocusProvider.

test("onMaxAttemptsFailed passed to HocuspocusProvider is executed when maxAttempts are exhausted", async (t) => {
	await new Promise((resolve, reject) => {
		const timeout = setTimeout(() => {
			reject(new Error("onMaxAttemptsFailed was not called"));
		}, 2000);

		const provider = new HocuspocusProvider({
			url: "ws://127.0.0.1:1",
			name: "hocuspocus-test",
			maxAttempts: 1,
			delay: 1,
			minDelay: 1,
			initialDelay: 0,
			jitter: false,
			onMaxAttemptsFailed({ error }) {
				clearTimeout(timeout);
				t.truthy(error);
				resolve("done");
			},
		});
		t.teardown(() => provider.destroy());
	});
});

test("retry options passed to HocuspocusProvider are used by the socket it creates", (t) => {
	const provider = new HocuspocusProvider({
		url: "ws://127.0.0.1:1",
		name: "hocuspocus-test",
		maxAttempts: 3,
		delay: 10,
		factor: 3,
		minDelay: 5,
		maxDelay: 100,
		jitter: false,
		timeout: 500,
		messageReconnectTimeout: 1234,
	});
	t.teardown(() => provider.destroy());

	const { configuration } = provider.configuration.websocketProvider;

	t.is(configuration.maxAttempts, 3);
	t.is(configuration.delay, 10);
	t.is(configuration.factor, 3);
	t.is(configuration.minDelay, 5);
	t.is(configuration.maxDelay, 100);
	t.is(configuration.jitter, false);
	t.is(configuration.timeout, 500);
	t.is(configuration.messageReconnectTimeout, 1234);
});
