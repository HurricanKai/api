import { parseArgs } from "node:util";
import { loadConfig } from "@colibri-social/appview/config";
import { createContext } from "@colibri-social/appview/context";
import { isMigrationStep, MIGRATION_STEPS, migrateCommunity } from "@colibri-social/community";
import { SERVICE_FRAGMENTS, serviceId } from "@colibri-social/identity";

const USAGE = "usage: colibri-migrate --community did:plc:... [--only <step>] [--dry-run]";

const main = async (): Promise<void> => {
	const { values } = parseArgs({
		options: {
			community: { type: "string" },
			only: { type: "string" },
			"dry-run": { type: "boolean", default: false },
		},
	});

	if (!values.community) {
		console.error(USAGE);
		process.exit(2);
	}

	const only = values.only;

	if (only !== undefined && !isMigrationStep(only)) {
		console.error(`unknown step ${only}, expected one of ${MIGRATION_STEPS.join(", ")}`);
		process.exit(2);
	}

	const completed = only ? new Set(MIGRATION_STEPS.filter((step) => step !== only)) : undefined;

	const config = loadConfig({ ...process.env, VOICE_ENABLED: "false" });
	const ctx = await createContext(config);

	const report = await migrateCommunity(
		{
			database: ctx.database,
			hostFor: (did) => ctx.hosts.hostFor(did),
			credentials: ctx.credentials,
			writer: ctx.writer,
			spaces: ctx.spaces,
			appviewService: serviceId(config.APPVIEW_DID, SERVICE_FRAGMENTS.appview),
			log: (message, detail) => ctx.log.info(detail ?? {}, message),
			dryRun: values["dry-run"],
			...(completed ? { completed } : {}),
		},
		values.community,
	);

	console.log(JSON.stringify(report, null, 2));

	for (const warning of report.warnings) console.warn(`warning: ${warning}`);

	await ctx.close();
	process.exit(0);
};

await main();
