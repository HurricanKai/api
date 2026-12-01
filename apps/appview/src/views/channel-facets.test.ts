import { describe, expect, it } from "vitest";
import { repairChannelFacets } from "./channel-facets.js";

const CHANNEL = "social.colibri.beta.richtext.facet#channel";
const MENTION = "social.colibri.beta.richtext.facet#mention";
const SPACE = "did:plc:sl3vdlq6jm3iq7jbkiuki2w5";

const facet = (features: unknown[]) => {
	return {
		index: { byteStart: 0, byteEnd: 5 },
		features,
	};
};

describe("repairChannelFacets", () => {
	it("keeps a channel feature that holds a record key", () => {
		const facets = [facet([{ $type: CHANNEL, channel: "3mrfn27iroist" }])];

		expect(repairChannelFacets(facets)).toEqual(facets);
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

		expect(repairChannelFacets(facets)).toEqual([
			facet([{ $type: CHANNEL, channel: "3mrfn27iroist" }]),
		]);
	});

	it("drops an unusable channel feature and keeps the others", () => {
		const mention = { $type: MENTION, did: SPACE };

		const facets = [
			facet([{ $type: CHANNEL, channel: "not a key" }, mention]),
			facet([{ $type: CHANNEL, channel: 42 }]),
		];

		expect(repairChannelFacets(facets)).toEqual([facet([mention])]);
	});

	it("returns undefined for missing facets", () => {
		expect(repairChannelFacets(null)).toBeUndefined();
		expect(repairChannelFacets([])).toBeUndefined();
	});
});
