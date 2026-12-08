import { WsReadyStates, writeAuthentication } from "@hocuspocus/common";
import test from "ava";
import * as encoding from "lib0/encoding";
import { newHocuspocus, sleep } from "../utils/index.ts";

const buildAuthFrame = (documentName: string, token: string): Uint8Array => {
	const encoder = encoding.createEncoder();
	encoding.writeVarString(encoder, documentName);
	encoding.writeVarUint(encoder, 2); // MessageType.Auth
	writeAuthentication(encoder, token);
	return encoding.toUint8Array(encoder);
};

const fakeWebSocket = () => {
	const websocket = {
		readyState: WsReadyStates.Open as number,
		sent: [] as Uint8Array[],
		send(message: Uint8Array) {
			websocket.sent.push(message);
		},
		close() {
			websocket.readyState = WsReadyStates.Closed;
		},
	};

	return websocket;
};

test("unloads a document when a closed socket finishes loading with awareness", async (t) => {
	let loadStarted!: () => void;
	const started = new Promise<void>((resolve) => {
		loadStarted = resolve;
	});

	let finishLoad!: () => void;
	const finish = new Promise<void>((resolve) => {
		finishLoad = resolve;
	});

	const server = await newHocuspocus(t, {
		async onLoadDocument({ document }) {
			document.awareness.setLocalState({ user: "server" });
			loadStarted();
			await finish;
		},
	});

	const websocket = fakeWebSocket();
	const connection = server.handleConnection(
		websocket as any,
		{ url: "/", headers: {} } as any,
	);

	connection.handleMessage(buildAuthFrame("closed-during-load", "token"));
	await started;

	websocket.close();
	connection.handleClose();
	finishLoad();
	await sleep(50);

	t.is(server.getDocumentsCount(), 0);
});
