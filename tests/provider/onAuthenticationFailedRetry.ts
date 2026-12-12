import test from "ava";
import { HocuspocusProvider } from "@hocuspocus/provider";
import {
	newHocuspocus,
	newHocuspocusProvider,
	newHocuspocusProviderWebsocket,
	sleep,
} from "../utils/index.ts";

test("provider retries auth with token function after initial failure", async (t) => {
	const docName = "superSecretDoc";
	const requiredToken = "SUPER-SECRET-TOKEN";

	const server = await newHocuspocus(t, {
		async onAuthenticate({ token, documentName }) {
			if (documentName !== docName) {
				throw new Error();
			}

			if (token !== requiredToken) {
				throw new Error();
			}
		},
	});

	const socket = newHocuspocusProviderWebsocket(t, server);

	let tokenCallCount = 0;

	const provider = newHocuspocusProvider(t, server, {
		websocketProvider: socket,
		name: docName,
		token: () => {
			tokenCallCount++;
			return tokenCallCount === 1 ? "wrongToken" : requiredToken;
		},
		onAuthenticationFailed() {
			provider.sendToken();
			provider.startSync();
		},
	});

	await sleep(2000);

	t.is(tokenCallCount, 2);
	t.is(provider.isAuthenticated, true);
});

test("second provider with same doc name succeeds after first fails auth", async (t) => {
	const docName = "superSecretDoc";
	const requiredToken = "SUPER-SECRET-TOKEN";

	const server = await newHocuspocus(t, {
		async onAuthenticate({ token, documentName }) {
			if (documentName !== docName) {
				throw new Error();
			}

			if (token !== requiredToken) {
				throw new Error();
			}
		},
	});

	const socket = newHocuspocusProviderWebsocket(t, server);

	const providerFail = newHocuspocusProvider(t, server, {
		websocketProvider: socket,
		token: "wrongToken",
		name: docName,
		onAuthenticated() {
			t.fail("providerFail should not authenticate");
		},
	});

	await sleep(1000);

	const providerOK = newHocuspocusProvider(t, server, {
		websocketProvider: socket,
		token: requiredToken,
		name: docName,
		onAuthenticationFailed() {
			t.fail("providerOK should not fail auth");
		},
	});

	await sleep(1000);

	t.is(providerFail.isAuthenticated, false);
	t.is(providerOK.isAuthenticated, true);
});

test("destroying the provider that failed auth keeps the provider that replaced it", async (t) => {
	const docName = "superSecretDoc";
	const requiredToken = "SUPER-SECRET-TOKEN";

	const server = await newHocuspocus(t, {
		async onAuthenticate({ token }) {
			if (token !== requiredToken) {
				throw new Error();
			}
		},
	});

	const socket = newHocuspocusProviderWebsocket(t, server);

	const providerFail = new HocuspocusProvider({
		websocketProvider: socket,
		token: "wrongToken",
		name: docName,
	});
	const authenticationFailed = new Promise((resolve) => {
		providerFail.on("authenticationFailed", resolve);
	});
	providerFail.attach();

	await authenticationFailed;

	const providerOK = new HocuspocusProvider({
		websocketProvider: socket,
		token: requiredToken,
		name: docName,
	});
	t.teardown(() => providerOK.destroy());
	const synced = new Promise((resolve) => {
		providerOK.on("synced", resolve);
	});
	providerOK.attach();

	await synced;

	// The application cleans up the provider it replaced.
	providerFail.destroy();

	t.is(socket.configuration.providerMap.get(docName), providerOK);

	// The replacement still receives changes for the document.
	const direct = await server.openDirectConnection(docName);
	await direct.transact((document) => {
		document.getMap("map").set("key", "value");
	});

	for (let i = 0; i < 20; i += 1) {
		if (providerOK.document.getMap("map").get("key") === "value") {
			break;
		}
		await sleep(100);
	}

	t.is(providerOK.document.getMap("map").get("key"), "value");

	await direct.disconnect();
});
