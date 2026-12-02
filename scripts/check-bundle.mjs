#!/usr/bin/env node
/**
 * First-load size check. Reads dist/index.html, finds every script and stylesheet the browser fetches
 * before the page can run (the entry module, its modulepreloads and CSS), and gzips each one.
 * Fails when the total JavaScript goes over the budget. Measured on 2 Dec 2026: 321 KB gzipped, then
 * 170 KB once Firebase moved out of the first download (src/lib/firebase.ts). The budget is that plus
 * room to grow. Lower it as more lazy-loading lands; never raise it to hide a regression.
 */
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const JS_BUDGET_KB = Number(process.env.JS_BUDGET_KB || 200);
const CSS_BUDGET_KB = Number(process.env.CSS_BUDGET_KB || 30);
const dist = process.argv[2] || 'dist';
const html = readFileSync(join(dist, 'index.html'), 'utf8');

const js = [
  ...html.matchAll(/<script[^>]*type="module"[^>]*src="(\/assets\/[^"]+\.js)"/g),
  ...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="(\/assets\/[^"]+\.js)"/g),
].map((m) => m[1]);
const css = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/g)].map((m) => m[1]);

const size = (p) => gzipSync(readFileSync(join(dist, p))).length / 1024;
const rows = [...new Set(js)].map((p) => [p, size(p)]);
const cssRows = [...new Set(css)].map((p) => [p, size(p)]);
const jsTotal = rows.reduce((t, [, s]) => t + s, 0);
const cssTotal = cssRows.reduce((t, [, s]) => t + s, 0);

const lines = ['| First-load file | gzipped |', '|---|---:|'];
for (const [p, s] of [...rows, ...cssRows]) lines.push(`| ${p} | ${s.toFixed(1)} KB |`);
lines.push(`| **JavaScript total** | **${jsTotal.toFixed(1)} KB** (budget ${JS_BUDGET_KB} KB) |`);
lines.push(`| **CSS total** | **${cssTotal.toFixed(1)} KB** (budget ${CSS_BUDGET_KB} KB) |`);
console.log(lines.join('\n'));

if (rows.length === 0) {
  console.error('No entry script found in dist/index.html.');
  process.exit(1);
}
let failed = false;
if (jsTotal > JS_BUDGET_KB) {
  console.error(`First-load JavaScript is ${jsTotal.toFixed(1)} KB gzipped, over the ${JS_BUDGET_KB} KB budget.`);
  failed = true;
}
if (cssTotal > CSS_BUDGET_KB) {
  console.error(`First-load CSS is ${cssTotal.toFixed(1)} KB gzipped, over the ${CSS_BUDGET_KB} KB budget.`);
  failed = true;
}
process.exit(failed ? 1 : 0);
