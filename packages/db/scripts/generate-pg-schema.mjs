import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../src/schema/sqlite.ts", import.meta.url));
const target = fileURLToPath(new URL("../src/schema/pg.ts", import.meta.url));

const HEADER = `/*
 * Generated from sqlite.ts by scripts/generate-pg-schema.mjs. Do not edit.
 */

`;

const HELPER_BLOCK = /^const (json|flag|timestamp) = [\s\S]*?^};$/gm;

const UNSUPPORTED = [
	[/text\([^)]*\{\s*mode:/, "text() with a mode, outside the json helper"],
	[/integer\([^)]*\{\s*mode:/, "integer() with a mode, outside the flag helper"],
	[/\bblob\(/, "blob()"],
	[/\breal\(/, "real()"],
	[/\bsql`/, "raw SQL"],
];

const REWRITES = [
	[/from "drizzle-orm\/sqlite-core"/g, 'from "drizzle-orm/pg-core"'],
	[/\bsqliteTable\b/g, "pgTable"],
	[/return text\(name, \{ mode: "json" \}\)\.\$type<T>\(\);/, "return jsonb(name).$type<T>();"],
	[/return integer\(name, \{ mode: "boolean" \}\);/, "return boolean(name);"],
	[
		/^import \{([\s\S]+?)\} from "drizzle-orm\/pg-core";?$/m,
		(_match, names) => {
			const named = names.split(/[\s,]+/).filter(Boolean);
			const imported = new Set([...named, "pgTable", "boolean", "jsonb"]);

			return `import { ${[...imported].sort().join(", ")} } from "drizzle-orm/pg-core";`;
		},
	],
];

const fail = (message) => {
	console.error(message);
	process.exit(1);
};

const original = readFileSync(source, "utf8");

const withoutHelpers = original.replace(HELPER_BLOCK, "");

for (const [pattern, what] of UNSUPPORTED) {
	if (pattern.test(withoutHelpers)) {
		fail(`sqlite.ts uses ${what}. Teach the generator that mapping before using it.`);
	}
}

const generated = REWRITES.reduce(
	(acc, [pattern, replacement]) => acc.replace(pattern, replacement),
	original,
);

if (/sqlite/i.test(generated)) {
	fail("generated schema still mentions sqlite, so a rewrite did not fire");
}

writeFileSync(target, HEADER + generated);
console.log(`generated ${target}`);
