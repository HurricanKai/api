import { describe, expect, it } from "vitest";
import { repairFacets } from "./channel-facets.js";

const CHANNEL = "social.colibri.beta.richtext.facet#channel";
const MENTION = "social.colibri.beta.richtext.facet#mention";
const ROLE = "social.colibri.beta.richtext.facet#role";
const LEGACY_COMMUNITY = "did:plc:jmrmqbjo2k6liddan6t2euxu";
const SPACE = "did:plc:sl3vdlq6jm3iq7jbkiuki2w5";

const facet = (features: unknown[]) => {
	return {
		index: { byteStart: 0, byteEnd: 5 },
		features,
	};
};

describe("repairFacets", () => {
	it("keeps a channel feature that holds a record key", () => {
		const facets = [facet([{ $type: CHANNEL, channel: "3mrfn27iroist" }])];

		expect(repairFacets(facets)).toEqual(facets);
	});

	it("reduces a space ref to its key", () => {
		const facets = [
			facet([
				{
					$type: CHANNEL,
					channel: `at:space/${SPACE}/social.colibri.beta.channel.text/3mrfn27iroist`,
				},
			]),
		];

		expect(repairFacets(facets)).toEqual([facet([{ $type: CHANNEL, channel: "3mrfn27iroist" }])]);
	});

	it("drops an unusable channel feature and keeps the others", () => {
		const mention = { $type: MENTION, did: SPACE };

		const facets = [
			facet([{ $type: CHANNEL, channel: "not a key" }, mention]),
			facet([{ $type: CHANNEL, channel: 42 }]),
		];

		expect(repairFacets(facets)).toEqual([facet([mention])]);
	});

	it("keeps a role feature that holds a record key", () => {
		const facets = [facet([{ $type: ROLE, role: "3msvu5znlksak" }])];

		expect(repairFacets(facets)).toEqual(facets);
	});

	it("reduces a legacy role URI to its key", () => {
		const facets = [
			facet([{ $type: ROLE, role: `at://${LEGACY_COMMUNITY}/social.colibri.role/3msvu5znlksak` }]),
		];

		expect(repairFacets(facets)).toEqual([facet([{ $type: ROLE, role: "3msvu5znlksak" }])]);
	});

	it("drops a role feature that points at another collection", () => {
		const mention = { $type: MENTION, did: SPACE };

		const facets = [
			facet([
				{ $type: ROLE, role: `at://${LEGACY_COMMUNITY}/app.bsky.feed.post/3msvu5znlksak` },
				mention,
			]),
		];

		expect(repairFacets(facets)).toEqual([facet([mention])]);
	});

	it("returns undefined for missing facets", () => {
		expect(repairFacets(null)).toBeUndefined();
		expect(repairFacets([])).toBeUndefined();
	});
});
