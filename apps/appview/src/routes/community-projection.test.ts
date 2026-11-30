import { openTestDatabase, type TestDatabase } from "@colibri-social/appview-db";
import { CommunityLoader } from "@colibri-social/community";
import { communitySpaces } from "@colibri-social/lexicons";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { AppContext } from "../context.js";
import { awaitCommunityProjection } from "./community-projection.js";

type Logged = {
	detail: Record<string, unknown>;
	event: string;
};

const NOW = "2026-11-29T00:00:00.000Z";
const COMMUNITY = "did:plc:createdcommunityxxxxxxxxx";
const CREATOR = "did:plc:creatorxxxxxxxxxxxxxxxxxxx";

let database: TestDatabase;
let ctx: AppContext;
let logged: Logged[];
let clock: number;
let slept: number[];

const insertCommunity = async () => {
	const spaces = communitySpaces(COMMUNITY);

	await database.db.insert(database.tables.communities).values({
		did: COMMUNITY,
		handle: null,
		name: "Created",
		description: null,
		pictureCid: null,
		bannerCid: null,
		requiresApproval: false,
		linkEmbeds: true,
		labelers: [],
		migratedFrom: null,
		profileSpace: spaces.profile,
		configSpace: spaces.configuration,
		membersSpace: spaces.members,
		moderationSpace: spaces.moderation,
		indexedAt: NOW,
	});
};

const insertCreator = async () => {
	await database.db.insert(database.tables.members).values({
		community: COMMUNITY,
		did: CREATOR,
		roles: [],
		joinedAt: NOW,
	});
};

const wait = (onSleep?: (count: number) => Promise<void>) => {
	return awaitCommunityProjection(ctx, COMMUNITY, CREATOR, {
		timeoutMs: 1_000,
		pollMs: 100,
		now: () => clock,
		sleep: async (ms) => {
			slept.push(ms);
			clock += ms;
			await onSleep?.(slept.length);
		},
	});
};

beforeEach(async () => {
	database = await openTestDatabase();
	logged = [];
	clock = 0;
	slept = [];

	ctx = {
		database,
		loader: new CommunityLoader({ db: database.db, tables: database.tables }),
		log: {
			info: (detail: Record<string, unknown>, event: string) => logged.push({ detail, event }),
		},
	} as unknown as AppContext;
});

afterEach(async () => {
	await database.destroy();
});

describe("awaitCommunityProjection", () => {
	it("returns at once when the community and its creator are projected", async () => {
		await insertCommunity();
		await insertCreator();

		await expect(wait()).resolves.toBe(true);
		expect(slept).toEqual([]);
	});

	it("waits until the creator's membership is projected too", async () => {
		await insertCommunity();

		const projected = await wait(async (count) => {
			if (count === 3) await insertCreator();
		});

		expect(projected).toBe(true);
		expect(slept).toEqual([100, 100, 100]);
	});

	it("waits until the community row appears", async () => {
		const projected = await wait(async (count) => {
			if (count !== 2) return;

			await insertCommunity();
			await insertCreator();
		});

		expect(projected).toBe(true);
		expect(slept).toHaveLength(2);
	});

	it("gives up after the timeout and logs the pending community", async () => {
		await expect(wait()).resolves.toBe(false);
		expect(slept).toHaveLength(10);

		expect(logged).toEqual([
			{ detail: { community: COMMUNITY }, event: "community.projectionPending" },
		]);
	});
});
