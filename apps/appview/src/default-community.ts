import { InvalidRequestError } from "@atproto/xrpc-server";
import { Membership } from "@colibri-social/community";
import { and, eq } from "drizzle-orm";
import type { AppContext } from "./context.js";
import { joinCommunityAndAnnounce } from "./routes/community-write.js";
import { ActorViews } from "./views/actor.js";

export type DefaultCommunity = {
	ensure: (did: string) => Promise<void>;
};

const SEED_BATCH_SIZE = 500;

const SETTLED_FAILURES: ReadonlySet<string> = new Set(["AlreadyMember", "Banned"]);

const isSettled = (error: unknown) => {
	return error instanceof InvalidRequestError && SETTLED_FAILURES.has(error.customErrorName ?? "");
};

export const createDefaultCommunity = (
	ctx: AppContext,
	membership: Membership = new Membership({
		db: ctx.database.db,
		tables: ctx.database.tables,
		loader: ctx.loader,
		writer: ctx.writer,
	}),
): DefaultCommunity => {
	const community = ctx.config.DEFAULT_COMMUNITY_DID;
	const { db, tables } = ctx.database;
	const actors = new ActorViews(ctx);
	const settled = new Set<string>();
	const pending = new Map<string, Promise<void>>();

	const granted = async (target: string, did: string) => {
		const [row] = await db
			.select({ did: tables.defaultCommunityGrants.did })
			.from(tables.defaultCommunityGrants)
			.where(
				and(
					eq(tables.defaultCommunityGrants.community, target),
					eq(tables.defaultCommunityGrants.did, did),
				),
			)
			.limit(1);

		return row !== undefined;
	};

	const grant = async (target: string, did: string) => {
		await db
			.insert(tables.defaultCommunityGrants)
			.values({
				community: target,
				did,
				grantedAt: new Date().toISOString(),
			})
			.onConflictDoNothing();
	};

	const admit = async (target: string, did: string) => {
		if (did === target) return;
		if (await granted(target, did)) return;

		try {
			const body = await joinCommunityAndAnnounce(ctx, actors, membership, did, target);

			ctx.log.info({ community: target, did, status: body.status }, "defaultCommunity.joined");
		} catch (error) {
			if (!isSettled(error)) throw error;
		}

		await grant(target, did);
	};

	const ensure = async (did: string) => {
		if (!community || settled.has(did)) return;

		const running = pending.get(did);

		if (running) return running;

		const run = admit(community, did)
			.then(() => {
				settled.add(did);
			})
			.finally(() => {
				pending.delete(did);
			});

		pending.set(did, run);

		return run;
	};

	return { ensure };
};

export const seedDefaultCommunityGrants = async (ctx: AppContext): Promise<number> => {
	const community = ctx.config.DEFAULT_COMMUNITY_DID;

	if (!community) return 0;

	const { db, tables } = ctx.database;
	const grantedAt = new Date().toISOString();

	const members = await db
		.select({ did: tables.members.did })
		.from(tables.members)
		.where(eq(tables.members.community, community));

	for (let start = 0; start < members.length; start += SEED_BATCH_SIZE) {
		const batch = members.slice(start, start + SEED_BATCH_SIZE);

		await db
			.insert(tables.defaultCommunityGrants)
			.values(batch.map(({ did }) => ({ community, did, grantedAt })))
			.onConflictDoNothing();
	}

	return members.length;
};
