// Lists Hebrew text in src/ that has no English/Russian entry, and Hebrew JSX text that is not wrapped in t().
// Run: node scripts/i18n-check.mjs [--keys]   (--keys prints only the missing keys, one per line)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../src/", import.meta.url).pathname;
const skip = [/\/lib\/i18n\//, /\/_legal\//, /\/lib\/legal\.ts$/];
const heb = /[֐-׿]/;

const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|mjs)$/.test(f) && !skip.some((r) => r.test(p))) files.push(p);
  }
})(root);

// Keys defined in the message files
const keys = new Set();
const dupes = [];
const msgDir = join(root, "lib/i18n/msgs");
for (const f of readdirSync(msgDir)) {
  const src = readFileSync(join(msgDir, f), "utf8");
  for (const m of src.matchAll(/^\s*("(?:[^"\\]|\\.)*")\s*:\s*\[/gm)) {
    const k = JSON.parse(m[1]);
    if (keys.has(k)) dupes.push(`${f}: ${k}`);
    keys.add(k);
  }
}

const missing = new Map();
const unwrapped = [];
for (const file of files) {
  const raw = readFileSync(file, "utf8").split("\n").map((l) => (l.includes("he-only") ? "" : l)).join("\n");
  const src = raw.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const rel = file.slice(root.length);
  const lineOf = (i) => src.slice(0, i).split("\n").length;
  for (const m of src.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) {
    const s = m[1] ?? m[2] ?? m[3];
    if (!heb.test(s) || m[3]?.includes("${") || s.startsWith("/")) continue;
    if (!keys.has(s)) missing.set(s, `${rel}:${lineOf(m.index)}`);
  }
  for (const m of src.matchAll(/>([^<>{}]*[֐-׿][^<>{}]*)</g)) if (!/[;=]|&&/.test(m[1])) unwrapped.push(`${rel}:${lineOf(m.index)}  ${m[1].trim()}`);
  for (const m of src.replace(/\bt\("(?:[^"\\]|\\.)*"/g, 't(""').matchAll(/`[^`]*[֐-׿][^`]*\$\{[^`]*`/g)) unwrapped.push(`${rel}:${lineOf(m.index)}  template: ${m[0].slice(0, 90)}`);
}

if (process.argv.includes("--keys")) {
  for (const k of missing.keys()) console.log(JSON.stringify(k));
} else {
  for (const [k, where] of missing) console.log(`missing  ${where}  ${k}`);
  for (const u of unwrapped) console.log(`raw      ${u}`);
  for (const d of dupes) console.log(`dupe     ${d}`);
  console.log(`\n${missing.size} missing, ${unwrapped.length} raw, ${keys.size} keys`);
}
process.exitCode = missing.size || unwrapped.length ? 1 : 0;
