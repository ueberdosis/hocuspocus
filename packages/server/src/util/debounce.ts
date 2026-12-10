export const useDebounce = () => {
	const timers: Map<
		string,
		{
			timeout: NodeJS.Timeout;
			start: number;
			// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
			func: () => any | Promise<() => any>;
		}
	> = new Map();

	const runningExecutions: Map<string, Promise<any>> = new Map();

	const debounce = async (
		id: string,
		// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
		func: () => any | Promise<() => any>,
		debounce: number,
		maxDebounce: number,
	) => {
		const old = timers.get(id);
		const start = old?.start || Date.now();

		const run = async () => {
			timers.delete(id);

			if (runningExecutions.has(id)) {
				// wait for previous execution to finish, whether it failed or not
				await runningExecutions.get(id)?.catch(() => {});
			}

			const execution = Promise.resolve().then(func);

			runningExecutions.set(id, execution);
			try {
				return await execution;
			} finally {
				if (runningExecutions.get(id) === execution) {
					runningExecutions.delete(id);
				}
			}
		};

		if (old?.timeout) {
			clearTimeout(old.timeout);
		}

		if (debounce === 0) {
			return run();
		}

		if (Date.now() - start >= maxDebounce) {
			return run();
		}

		timers.set(id, {
			start,
			timeout: setTimeout(run, debounce),
			func: run,
		});
	};

	const executeNow = (id: string) => {
		const old = timers.get(id);
		if (old) {
			clearTimeout(old.timeout);
			return old.func();
		}
	};

	const cancel = (id: string) => {
		const old = timers.get(id);
		if (old) {
			clearTimeout(old.timeout);
			timers.delete(id);
		}
	};

	const isDebounced = (id: string): boolean => {
		return timers.has(id);
	};

	const isCurrentlyExecuting = (id: string): boolean => {
		return runningExecutions.has(id);
	};

	return { debounce, isDebounced, isCurrentlyExecuting, executeNow, cancel };
};
