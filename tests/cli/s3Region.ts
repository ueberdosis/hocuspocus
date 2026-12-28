import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import test from "ava";

const cli = fileURLToPath(
	new URL("../../packages/cli/src/index.js", import.meta.url),
);

// Starts the CLI and returns the S3 endpoint it prints during startup.
const getS3Endpoint = (args: string[], env: Record<string, string>) =>
	new Promise<string>((resolve, reject) => {
		const child = spawn(
			process.execPath,
			[
				"--conditions=source",
				"--experimental-transform-types",
				cli,
				"--port",
				"0",
				"--s3",
				"--s3-bucket",
				"example",
				...args,
			],
			{ env: { ...process.env, ...env } },
		);
		let output = "";

		child.stdout.on("data", (data) => {
			output += data;
			const match = output.match(/endpoint=(\S+)\s/);

			if (match) {
				child.kill();
				resolve(match[1]);
			}
		});
		child.on("error", reject);
		child.on("exit", () => reject(new Error(`CLI exited early: ${output}`)));
	});

test("uses AWS_REGION when --s3-region is not passed", async (t) => {
	const endpoint = await getS3Endpoint([], { AWS_REGION: "eu-west-1" });

	t.is(endpoint, "https://s3.eu-west-1.amazonaws.com");
});

test("prefers --s3-region over AWS_REGION", async (t) => {
	const endpoint = await getS3Endpoint(["--s3-region", "ap-south-1"], {
		AWS_REGION: "eu-west-1",
	});

	t.is(endpoint, "https://s3.ap-south-1.amazonaws.com");
});
