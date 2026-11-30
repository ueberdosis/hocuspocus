import { Redis } from "@hocuspocus/extension-redis";
import test from "ava";
import {
	newHocuspocus,
	redisConnectionSettings,
	sleep,
} from "../utils/index.ts";

test("an instance that is still loading does not end another instance's initial sync", async (t) => {
	const prefix = `extension-redis/loadingPeer-${crypto.randomUUID()}`;

	// An instance that holds a change that is not in storage.
	const holder = new Redis({ ...redisConnectionSettings, prefix });
	const holderServer = await newHocuspocus(t, { extensions: [holder] });
	const held = await holderServer.openDirectConnection("doc");
	await held.transact((doc) => {
		doc.getMap("config").set("foo", "bar");
	});

	// Delay its replies, so an instance that is still loading would answer
	// first.
	const publish = holder.pub.publish.bind(holder.pub) as any;
	(holder.pub as any).publish = async (channel: string, message: Buffer) => {
		if (channel.includes("#reply:")) {
			await sleep(300);
		}
		return publish(channel, message);
	};

	// An instance that is subscribed but still reading storage. The Redis
	// extension subscribes in its own onLoadDocument, which runs before this one.
	let finishLoading: () => void = () => {};
	const storageRead = new Promise<void>((resolve) => {
		finishLoading = resolve;
	});
	let startedLoading: () => void = () => {};
	const subscribed = new Promise<void>((resolve) => {
		startedLoading = resolve;
	});
	const loadingServer = await newHocuspocus(t, {
		extensions: [new Redis({ ...redisConnectionSettings, prefix })],
		async onLoadDocument() {
			startedLoading();
			await storageRead;
		},
	});
	const loading = loadingServer.openDirectConnection("doc");
	await subscribed;

	const server = await newHocuspocus(t, {
		extensions: [new Redis({ ...redisConnectionSettings, prefix })],
	});
	const direct = await server.openDirectConnection("doc");

	t.is(server.documents.get("doc")?.getMap("config").get("foo"), "bar");

	finishLoading();
	await (await loading).disconnect();
	await direct.disconnect();
	await held.disconnect();
});
