/**
 * Pure helpers behind scripts/check-bundle.mjs, kept separate so Vitest can test them
 * (src/__tests__/neuroUxAudit.test.tsx).
 */

/** Chunks that must never load on first paint: heritage pages, gazette styles, modals, Firebase. */
export const FORBIDDEN_FIRST_LOAD = [/heritage-gazette/, /\/eras-/, /HeritageBundle/, /EcosystemModals/, /firebase/i];

/** Devanagari (Hindi script). Urdu on Shafi Shifa is written in Nastaliq (Arabic script) only. */
export const DEVANAGARI = /[ऀ-ॿ]/;

/** Reads the first-load files out of a built index.html. */
export function firstLoadAssets(html) {
  const entry = [...html.matchAll(/<script[^>]*type="module"[^>]*src="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  const preloads = [...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  const css = [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/g)].map((m) => m[1]);
  return { entry: [...new Set(entry)], preloads: [...new Set(preloads)], css: [...new Set(css)] };
}

/** First-load files whose names say they belong to a lazy chunk. */
export function forbiddenFirstLoad(paths) {
  return paths.filter((p) => FORBIDDEN_FIRST_LOAD.some((re) => re.test(p)));
}

/** Line numbers (1-based) and the first Devanagari character found, per line. */
export function findDevanagari(text) {
  const hits = [];
  text.split('\n').forEach((line, i) => {
    const m = DEVANAGARI.exec(line);
    if (m) hits.push({ line: i + 1, char: m[0] });
  });
  return hits;
}

/**
 * Checks sizes (KB, gzipped) against budgets. Returns the list of failures (empty = pass).
 * sizes: { entryJs, entryCss, totalJs, totalCss }
 */
export function budgetFailures(sizes, budgets) {
  const out = [];
  if (sizes.entryJs > budgets.entryJs) out.push(`Entry JavaScript is ${sizes.entryJs.toFixed(1)} KB gzipped, over ${budgets.entryJs} KB.`);
  if (sizes.entryCss > budgets.entryCss) out.push(`Entry CSS is ${sizes.entryCss.toFixed(1)} KB gzipped, over ${budgets.entryCss} KB.`);
  if (sizes.totalJs > budgets.totalJs) out.push(`First-load JavaScript is ${sizes.totalJs.toFixed(1)} KB gzipped, over ${budgets.totalJs} KB.`);
  if (sizes.totalCss > budgets.totalCss) out.push(`First-load CSS is ${sizes.totalCss.toFixed(1)} KB gzipped, over ${budgets.totalCss} KB.`);
  return out;
}
