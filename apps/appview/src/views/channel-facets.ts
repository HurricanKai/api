import { isValidRecordKey } from "@atproto/syntax";
import { tryParseSpaceRef } from "@colibri-social/space";

type FacetLike = {
	features: unknown[];
};

const CHANNEL_FEATURE = "social.colibri.beta.richtext.facet#channel";

const channelKeyOf = (value: unknown): string | undefined => {
	if (typeof value !== "string") return undefined;
	if (isValidRecordKey(value)) return value;

	return tryParseSpaceRef(value)?.skey;
};

const repairFeature = (feature: unknown): unknown => {
	const typed = feature as { $type?: string; channel?: unknown };

	if (typed?.$type !== CHANNEL_FEATURE) return feature;

	const key = channelKeyOf(typed.channel);

	return key ? { ...typed, channel: key } : undefined;
};

export const repairChannelFacets = <T extends FacetLike>(
	facets: T[] | null | undefined,
): T[] | undefined => {
	if (!facets) return undefined;

	const repaired = facets.flatMap((facet) => {
		const features = facet.features.map(repairFeature).filter((feature) => feature !== undefined);

		return features.length ? [{ ...facet, features }] : [];
	});

	return repaired.length ? repaired : undefined;
};
