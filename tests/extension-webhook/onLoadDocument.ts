import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import test from "ava";
import { Events, Webhook } from "../../packages/extension-webhook/src/index.ts";
import { newHocuspocus } from "../utils/index.ts";

test("does not import a plain text reply into a new document", async (t) => {
	const receiver = createServer((_request, response) => {
		response.writeHead(200, { "Content-Type": "text/plain" });
		response.end("OK");
	});
	await new Promise<void>((resolve) => receiver.listen(0, resolve));
	t.teardown(() => {
		receiver.close();
	});
	const { port } = receiver.address() as AddressInfo;

	const server = await newHocuspocus(t, {
		extensions: [
			new Webhook({
				url: `http://localhost:${port}`,
				events: [Events.onCreate],
			}),
		],
	});
	const connection = await server.openDirectConnection("example");

	t.deepEqual([...(connection.document?.share.keys() ?? [])], []);
	await connection.disconnect();
});
