#!/usr/bin/env node
/**
 * First-load and script-purity check, run in CI after `vite build` (.github/workflows/build-and-test.yml).
 *
 * Fails when:
 *  - dist/index.html loads a lazy chunk on first paint (heritage, gazette, eras, modals, Firebase);
 *  - the entry script is over 75 KB gzipped, or the entry stylesheet over 14 KB;
 *  - all first-load JavaScript is over 130 KB (measured 112 KB on 3 Dec 2026, after Phase 4);
 *  - any built text file contains Devanagari: Urdu here is Nastaliq only.
 * Lower the budgets as more lazy-loading lands; never raise them to hide a regression.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, relative } from 'node:path';
import { budgetFailures, findDevanagari, firstLoadAssets, forbiddenFirstLoad } from './bundleChecks.mjs';

const BUDGETS = {
  entryJs: Number(process.env.ENTRY_JS_BUDGET_KB || 75),
  entryCss: Number(process.env.ENTRY_CSS_BUDGET_KB || 14),
  totalJs: Number(process.env.JS_BUDGET_KB || 130),
  totalCss: Number(process.env.CSS_BUDGET_KB || 30),
};
const TEXT_FILE = /\.(js|mjs|css|html|json|webmanifest|txt|svg|xml)$/;

const dist = process.argv[2] || 'dist';
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const { entry, preloads, css } = firstLoadAssets(html);
const size = (p) => gzipSync(readFileSync(join(dist, p))).length / 1024;
const sum = (list) => list.reduce((t, p) => t + size(p), 0);

const failures = [];
if (entry.length === 0) failures.push('No entry script found in dist/index.html.');

const sizes = {
  entryJs: sum(entry),
  entryCss: css.filter((p) => /\/index-[^/]+\.css$/.test(p)).reduce((t, p) => t + size(p), 0),
  totalJs: sum([...entry, ...preloads]),
  totalCss: sum(css),
};

const lines = ['| First-load file | gzipped |', '|---|---:|'];
for (const p of [...entry, ...preloads, ...css]) lines.push(`| ${p} | ${size(p).toFixed(1)} KB |`);
lines.push(`| **Entry JavaScript** | **${sizes.entryJs.toFixed(1)} KB** (budget ${BUDGETS.entryJs} KB) |`);
lines.push(`| **Entry CSS** | **${sizes.entryCss.toFixed(1)} KB** (budget ${BUDGETS.entryCss} KB) |`);
lines.push(`| **JavaScript total** | **${sizes.totalJs.toFixed(1)} KB** (budget ${BUDGETS.totalJs} KB) |`);
lines.push(`| **CSS total** | **${sizes.totalCss.toFixed(1)} KB** (budget ${BUDGETS.totalCss} KB) |`);

failures.push(...budgetFailures(sizes, BUDGETS));
for (const p of forbiddenFirstLoad([...entry, ...preloads, ...css])) {
  failures.push(`dist/index.html loads ${p} on first paint; it must stay lazy.`);
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (TEXT_FILE.test(name)) yield p;
  }
}
for (const file of walk(dist)) {
  const hits = findDevanagari(readFileSync(file, 'utf8'));
  if (hits.length) failures.push(`Devanagari "${hits[0].char}" in ${relative(dist, file)} (line ${hits[0].line}). Use Urdu in Nastaliq.`);
}

console.log(lines.join('\n'));
if (failures.length) {
  console.error(`\nFAIL\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nPASS');
