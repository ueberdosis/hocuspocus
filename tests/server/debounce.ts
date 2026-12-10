import { useDebounce } from "@hocuspocus/server";
import test from "ava";
import { sleep } from "../utils/index.ts";

test("maxDebounce does not queue an execution per call while a slow execution is in flight", async (t) => {
	const { debounce } = useDebounce();

	let executions = 0;
	const func = async () => {
		executions += 1;
		// the first execution is slower than maxDebounce, simulating a
		// database/S3 latency spike during a store
		await sleep(executions === 1 ? 500 : 10);
	};

	// Continuous calls, like a busy collaborative document: each call resets
	// the debounce timeout, so only the maxDebounce branch triggers executions
	// (at most one per 200ms).
	const end = Date.now() + 1_000;
	while (Date.now() < end) {
		debounce("doc", func, 50, 200);
		await sleep(20);
	}
	await sleep(600); // let in-flight and queued executions finish

	// ~1s of continuous calls with maxDebounce=200 should execute ~5 times.
	// If run() suspends on the in-flight execution before deleting the timer
	// entry, the stale entry keeps satisfying the maxDebounce age check and
	// every call during the slow execution queues another run (~25 executions).
	t.true(executions <= 8, `executed ${executions} times, expected ~5`);
});

test("a failed execution does not block later executions for the same id", async (t) => {
	const { debounce, isCurrentlyExecuting } = useDebounce();

	await t.throwsAsync(
		debounce(
			"doc",
			async () => {
				throw new Error("store failed");
			},
			0,
			0,
		),
		{ message: "store failed" },
	);

	t.false(isCurrentlyExecuting("doc"));

	let ran = false;
	await debounce(
		"doc",
		async () => {
			ran = true;
		},
		0,
		0,
	);

	t.true(ran);
});

test("calls waiting on a failed execution do not run concurrently", async (t) => {
	const { debounce } = useDebounce();

	let active = 0;
	let maxActive = 0;
	const slow = async () => {
		active += 1;
		maxActive = Math.max(maxActive, active);
		await sleep(30);
		active -= 1;
	};

	const a = debounce(
		"doc",
		async () => {
			await sleep(30);
			throw new Error("fail");
		},
		0,
		0,
	).catch(() => {});
	await sleep(5);
	const b = debounce("doc", slow, 0, 0);
	const c = debounce("doc", slow, 0, 0);
	await Promise.all([a, b, c]);

	t.is(maxActive, 1);
});
