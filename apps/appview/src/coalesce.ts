export type CoalescerOptions = {
	delayMs: number;
	maxWaitMs: number;
	run: (key: string) => Promise<void>;
	onError: (key: string, error: unknown) => void;
	now?: () => number;
};

export type Coalescer = {
	schedule: (key: string) => void;
	stop: () => void;
};

type Entry = {
	firstAt: number;
	timer: ReturnType<typeof setTimeout> | null;
	running: boolean;
	again: boolean;
};

export const createCoalescer = (options: CoalescerOptions): Coalescer => {
	const now = options.now ?? Date.now;
	const entries = new Map<string, Entry>();
	let stopped = false;

	const arm = (key: string, entry: Entry) => {
		if (entry.timer) clearTimeout(entry.timer);

		const wait = Math.max(0, Math.min(options.delayMs, entry.firstAt + options.maxWaitMs - now()));

		entry.timer = setTimeout(() => void fire(key, entry), wait);
		entry.timer.unref?.();
	};

	const fire = async (key: string, entry: Entry) => {
		entry.timer = null;
		entry.running = true;

		try {
			await options.run(key);
		} catch (error) {
			options.onError(key, error);
		}

		entry.running = false;

		if (stopped || !entry.again) {
			entries.delete(key);

			return;
		}

		entry.again = false;
		entry.firstAt = now();
		arm(key, entry);
	};

	const schedule = (key: string) => {
		if (stopped) return;

		const existing = entries.get(key);

		if (existing?.running) {
			existing.again = true;

			return;
		}

		const entry = existing ?? { firstAt: now(), timer: null, running: false, again: false };

		entries.set(key, entry);
		arm(key, entry);
	};

	const stop = () => {
		stopped = true;

		for (const entry of entries.values()) {
			if (entry.timer) clearTimeout(entry.timer);
		}

		entries.clear();
	};

	return { schedule, stop };
};
