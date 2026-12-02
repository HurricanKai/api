import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCoalescer } from "./coalesce.js";

let runs: string[];
let errors: string[];
let release: () => void;
let gate: Promise<void> | null;

const coalescer = (delayMs = 100, maxWaitMs = 1_000) => {
	return createCoalescer({
		delayMs,
		maxWaitMs,
		run: async (key) => {
			runs.push(key);

			if (gate) await gate;
		},
		onError: (key) => errors.push(key),
	});
};

beforeEach(() => {
	vi.useFakeTimers();
	runs = [];
	errors = [];
	gate = null;
	release = () => {};
});

afterEach(() => {
	vi.useRealTimers();
});

describe("createCoalescer", () => {
	it("runs once for a burst of schedules on one key", async () => {
		const subject = coalescer();

		for (let index = 0; index < 1_600; index += 1) subject.schedule("owner");

		await vi.advanceTimersByTimeAsync(100);

		expect(runs).toEqual(["owner"]);
	});

	it("waits until the burst goes quiet", async () => {
		const subject = coalescer();

		for (let index = 0; index < 5; index += 1) {
			subject.schedule("owner");
			await vi.advanceTimersByTimeAsync(80);
		}

		expect(runs).toEqual([]);

		await vi.advanceTimersByTimeAsync(100);

		expect(runs).toEqual(["owner"]);
	});

	it("runs by the max wait while schedules keep coming", async () => {
		const subject = coalescer(100, 300);

		for (let index = 0; index < 10; index += 1) {
			subject.schedule("owner");
			await vi.advanceTimersByTimeAsync(50);
		}

		expect(runs).toEqual(["owner"]);
	});

	it("keeps keys apart", async () => {
		const subject = coalescer();

		subject.schedule("a");
		subject.schedule("b");
		subject.schedule("a");

		await vi.advanceTimersByTimeAsync(100);

		expect(runs.sort()).toEqual(["a", "b"]);
	});

	it("runs again once after a run that saw new schedules", async () => {
		const subject = coalescer();

		gate = new Promise((resolve) => {
			release = resolve;
		});

		subject.schedule("owner");
		await vi.advanceTimersByTimeAsync(100);

		subject.schedule("owner");
		subject.schedule("owner");
		gate = null;
		release();

		await vi.advanceTimersByTimeAsync(100);

		expect(runs).toEqual(["owner", "owner"]);

		await vi.advanceTimersByTimeAsync(1_000);

		expect(runs).toEqual(["owner", "owner"]);
	});

	it("reports a failed run and accepts the next schedule", async () => {
		const subject = createCoalescer({
			delayMs: 100,
			maxWaitMs: 1_000,
			run: async (key) => {
				runs.push(key);

				throw new Error("down");
			},
			onError: (key) => errors.push(key),
		});

		subject.schedule("owner");
		await vi.advanceTimersByTimeAsync(100);
		subject.schedule("owner");
		await vi.advanceTimersByTimeAsync(100);

		expect(runs).toEqual(["owner", "owner"]);
		expect(errors).toEqual(["owner", "owner"]);
	});

	it("drops pending runs on stop", async () => {
		const subject = coalescer();

		subject.schedule("owner");
		subject.stop();
		subject.schedule("owner");

		await vi.advanceTimersByTimeAsync(1_000);

		expect(runs).toEqual([]);
	});
});
