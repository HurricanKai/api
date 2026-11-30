import { and, eq } from "drizzle-orm";
import type { AppContext } from "../context.js";

export type ProjectionWaitOptions = {
	timeoutMs?: number;
	pollMs?: number;
	sleep?: (ms: number) => Promise<void>;
	now?: () => number;
};

type ProjectionContext = Pick<AppContext, "database" | "loader" | "log">;

const PROJECTION_TIMEOUT_MS = 5_000;
const PROJECTION_POLL_MS = 100;

const defaultSleep = (ms: number) => {
	return new Promise<void>((resolve) => setTimeout(resolve, ms));
};

const isProjected = async (
	ctx: ProjectionContext,
	community: string,
	creator: string,
): Promise<boolean> => {
	if (!(await ctx.loader.community(community))) return false;

	const { db, tables } = ctx.database;

	const [member] = await db
		.select({ did: tables.members.did })
		.from(tables.members)
		.where(and(eq(tables.members.community, community), eq(tables.members.did, creator)))
		.limit(1);

	return member !== undefined;
};

export const awaitCommunityProjection = async (
	ctx: ProjectionContext,
	community: string,
	creator: string,
	options: ProjectionWaitOptions = {},
): Promise<boolean> => {
	const timeoutMs = options.timeoutMs ?? PROJECTION_TIMEOUT_MS;
	const pollMs = options.pollMs ?? PROJECTION_POLL_MS;
	const sleep = options.sleep ?? defaultSleep;
	const now = options.now ?? Date.now;
	const deadline = now() + timeoutMs;

	while (!(await isProjected(ctx, community, creator))) {
		if (now() >= deadline) {
			ctx.log.info({ community }, "community.projectionPending");

			return false;
		}

		await sleep(pollMs);
	}

	return true;
};
