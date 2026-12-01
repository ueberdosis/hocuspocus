import { Throttle } from "@hocuspocus/extension-throttle";
import type { onConnectPayload } from "@hocuspocus/server";
import test from "ava";

const payload = (headers: Record<string, string> = {}) =>
	({
		request: { headers: new Headers(headers) },
	}) as unknown as onConnectPayload;

// Throttle rejects with `undefined`, so there is no error to inspect; only whether the
// connection was rejected matters here.
const isRejected = async (connect: () => Promise<any>) => {
	try {
		await connect();
		return false;
	} catch {
		return true;
	}
};

test("connections without a client IP are not throttled", async (t) => {
	const throttle = new Throttle({ throttle: 2, banTime: 5 });
	t.teardown(() => throttle.onDestroy());

	for (let i = 0; i < 10; i += 1) {
		// eslint-disable-next-line no-await-in-loop
		await throttle.onConnect(payload());
	}

	// Bucketing unidentified clients under "" banned all of them at once, so nothing is
	// recorded for the empty key.
	t.false(throttle.bannedIps.has(""));
	t.false(throttle.connectionsByIp.has(""));
});

test("x-forwarded-for is bucketed by its first hop", async (t) => {
	const throttle = new Throttle({ throttle: 2, banTime: 5 });
	t.teardown(() => throttle.onDestroy());

	const client = "203.0.113.7";

	await throttle.onConnect(
		payload({ "x-forwarded-for": `${client}, 10.0.0.1` }),
	);
	await throttle.onConnect(
		payload({ "x-forwarded-for": `${client}, 10.0.0.2` }),
	);

	t.true(
		await isRejected(() =>
			throttle.onConnect(payload({ "x-forwarded-for": client })),
		),
	);

	t.true(throttle.isBanned(client));
	t.false(throttle.connectionsByIp.has(`${client}, 10.0.0.1`));
});

test("x-real-ip wins over x-forwarded-for", async (t) => {
	const throttle = new Throttle({ throttle: 1, banTime: 5 });
	t.teardown(() => throttle.onDestroy());

	const realIp = "198.51.100.4";

	await throttle.onConnect(
		payload({ "x-real-ip": realIp, "x-forwarded-for": "203.0.113.9" }),
	);
	t.true(
		await isRejected(() =>
			throttle.onConnect(payload({ "x-real-ip": realIp })),
		),
	);

	t.true(throttle.isBanned(realIp));
	t.false(throttle.connectionsByIp.has("203.0.113.9"));
});

test("an empty first hop in x-forwarded-for is throttled, not skipped", async (t) => {
	const throttle = new Throttle({ throttle: 2, banTime: 5 });
	t.teardown(() => throttle.onDestroy());

	// The client controls the header, so it can make its first hop empty. Treating that as
	// "no client IP" would let it reconnect forever; it has to land in one shared bucket
	// whose key it cannot vary per request.
	await throttle.onConnect(payload({ "x-forwarded-for": ", 198.51.100.4" }));
	await throttle.onConnect(payload({ "x-forwarded-for": ", 203.0.113.8" }));

	t.true(
		await isRejected(() =>
			throttle.onConnect(payload({ "x-forwarded-for": ", 192.0.2.1" })),
		),
	);

	t.true(throttle.bannedIps.size === 1);
	t.false(throttle.isBanned(""));
	t.false(throttle.connectionsByIp.has(""));
});

test("getIp resolves the client IP and an empty result skips throttling", async (t) => {
	let resolvedIp = "198.51.100.20";
	const throttle = new Throttle({
		throttle: 1,
		banTime: 5,
		getIp: () => resolvedIp,
	});
	t.teardown(() => throttle.onDestroy());

	await throttle.onConnect(payload());
	t.true(await isRejected(() => throttle.onConnect(payload())));

	t.true(throttle.isBanned("198.51.100.20"));

	// An explicit empty IP means the runtime cannot identify the client: skip, and do not
	// silently fall back to a header the caller said it did not trust.
	resolvedIp = "";
	await throttle.onConnect(payload({ "x-real-ip": "198.51.100.21" }));

	t.false(throttle.isBanned("198.51.100.21"));
	t.false(throttle.connectionsByIp.has("198.51.100.21"));
});
