import { Redis } from "@hocuspocus/extension-redis";
import test from "ava";
import { newHocuspocus, redisConnectionSettings } from "../utils/index.ts";
import { retryableAssertion } from "../utils/retryableAssertion.ts";

test("unsubscribes when a later onLoadDocument hook fails", async (t) => {
	const prefix = `extension-redis/loadFailure-${crypto.randomUUID()}`;
	const redis = new Redis({ ...redisConnectionSettings, prefix });
	const server = await newHocuspocus(t, {
		extensions: [redis],
		async onLoadDocument() {
			throw new Error("storage is down");
		},
	});

	await t.throwsAsync(server.openDirectConnection("failing-doc"));

	await retryableAssertion(t, async (tt) => {
		const [, count] = (await redis.pub.pubsub(
			"NUMSUB",
			`${prefix}:failing-doc`,
		)) as [string, number];
		tt.is(Number(count), 0);
	});
});
