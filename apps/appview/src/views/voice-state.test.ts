import { openTestDatabase, type TestDatabase } from "@colibri-social/appview-db";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { AppContext } from "../context.js";
import { createVoiceCalls, type ParticipantState } from "../voice-calls.js";
import { loadVoiceState } from "./voice-state.js";

const ACTOR = "did:plc:voicestateactor000000000";
const LOUNGE = "at:space/did:plc:voicestatespacexxxxxxxxx/social.colibri.beta.channel.voice/lounge";

const IDLE: ParticipantState = {
	muted: false,
	deafened: false,
	serverMuted: false,
	serverDeafened: false,
	camera: false,
	screen: false,
};

let database: TestDatabase;

beforeEach(async () => {
	database = await openTestDatabase();
});

afterEach(async () => {
	await database.close();
});

describe("loadVoiceState", () => {
	it("waits for a pending participant write on this node", async () => {
		const calls = createVoiceCalls({ database, nodeId: "node-a" });
		let release: () => void = () => {};

		const gate = new Promise<void>((resolve) => {
			release = resolve;
		});

		const pending = gate.then(() => calls.joined(ACTOR, LOUNGE, IDLE));

		const ctx = {
			database,
			voiceRoster: {
				isJoined: () => false,
				apply: async () => {},
				settled: (did: string) => (did === ACTOR ? pending : Promise.resolve()),
			},
		} as unknown as AppContext;

		const loaded = loadVoiceState(ctx, ACTOR);

		release();

		expect((await loaded)?.channel).toBe(LOUNGE);
	});

	it("reads straight from the table when nothing is pending", async () => {
		const ctx = { database } as unknown as AppContext;

		expect(await loadVoiceState(ctx, ACTOR)).toBeUndefined();
	});
});
