import test from "ava";
import type { Connection } from "@hocuspocus/server";
import { newHocuspocus, newHocuspocusProvider } from "../utils/index.ts";

test("setReadOnly tells the client its new scope", async (t) => {
	let connection!: Connection;
	const server = await newHocuspocus(t, {
		async connected(data) {
			connection = data.connection;
		},
	});

	const provider = newHocuspocusProvider(t, server);
	await new Promise((resolve) => provider.on("synced", resolve));
	t.is(provider.authorizedScope, "read-write");

	const readonly = new Promise((resolve) => provider.on("authenticated", resolve));
	connection.setReadOnly(true);
	await readonly;
	t.is(provider.authorizedScope, "readonly");
	t.true(connection.readOnly);

	const writable = new Promise((resolve) => provider.on("authenticated", resolve));
	connection.setReadOnly(false);
	await writable;
	t.is(provider.authorizedScope, "read-write");
});

test("tells the client when onLoadDocument makes the connection read-only", async (t) => {
	const server = await newHocuspocus(t, {
		async onLoadDocument({ connectionConfig }) {
			connectionConfig.readOnly = true;
		},
	});

	const provider = newHocuspocusProvider(t, server);
	await new Promise((resolve) => provider.on("synced", resolve));
	await new Promise((resolve) => setTimeout(resolve, 50));
	t.is(provider.authorizedScope, "readonly");
});
