/**
 * A relic's numbers at your levels and stars, worked out as the wiki's relic page does it (Purrwikimania's relics.js,
 * `calc`), rounding down at the same steps so the figures match the game's.
 *
 * @typedef {import('./table.js').Catalog} Catalog
 * @typedef {import('./table.js').CatalogRelic} CatalogRelic
 * @typedef {{ level: number, season?: number|null, seasonLevel?: number, star?: number }} Levels
 *   level: relic level (1 to the catalog's maxLevel); season: a season's id (its bonus) or none; seasonLevel: 0 to
 *   the season's max; star: 0–6 (6 = awakened)
 */

/** A table's row for a level; past its last level, the last, before its first, the first (the wiki's rowAt). */
export function rowAt(table, id, level) {
  const rows = table?.[id];
  if (!rows) return null;
  if (rows[level]) return rows[level];
  const levels = Object.keys(rows).map(Number).sort((a, b) => a - b);
  if (!levels.length) return null;
  return rows[level > levels.at(-1) ? levels.at(-1) : levels[0]];
}

/** The season level that counts: none without a season. */
const seasonLevelOf = (o) => (o.season ? Math.max(0, o.seasonLevel || 0) : 0);

/** How many times a conditional relic's condition can count at a level (its trigger limit). 1 for any other. */
export function maxHits(relic, level) {
  const t = relic.task;
  if (!t) return 1;
  if (!t.hits?.length) return t.max;
  return t.hits[Math.min(Math.max(1, level), t.hits.length) - 1];
}

/**
 * One property of a relic, in the game's units (a percentage ×100): `v` with every trigger of a conditional relic
 * counted (the condition maxed out), `per` what one trigger gives (null for a relic without one), `hits` the limit.
 * @returns {{ v: number, per: number|null, hits: number }}
 */
export function propValue(catalog, relic, prop, o) {
  const row = rowAt(catalog.curves, relic.cv, o.level);
  let v = row?.[prop] ?? 0;
  const sl = seasonLevelOf(o);
  if (sl > 0) {
    const b = rowAt(catalog.bless, o.season, sl);
    if (b?.[prop]) v = Math.floor(v * (1 + b[prop] / 10000));
  }
  const f = rowAt(catalog.star, relic.sc, o.star || 0)?.[prop] ?? 10000;
  v = Math.floor((v * f) / 10000);
  if (!relic.task || prop !== relic.prop) return { v, per: null, hits: 1 };
  const hits = maxHits(relic, o.level + sl);
  const per = Math.floor(v / hits) || 1;
  return { v: per * hits, per, hits };
}

/**
 * A relic's effect at these levels: `base` at 0★ and `total` at its stars (the extra from stars is the difference),
 * with a conditional relic's `per` trigger and trigger limit `hits` (at its stars). Null for a relic with no effect.
 * @param {Levels} o
 */
export function relicValue(catalog, relic, o) {
  if (!relic.prop) return null;
  const base = propValue(catalog, relic, relic.prop, { ...o, star: 0 }).v;
  const at = propValue(catalog, relic, relic.prop, o);
  return { base, total: at.v, per: at.per, hits: at.hits };
}

/** A property's name, as the game shows it ("Crit Rate", "ATK"). */
export const propName = (catalog, prop) => catalog.props[prop]?.name ?? prop;

/** Whether a property is a percentage (stored ×100). */
export const isPct = (catalog, prop) => !!catalog.props[prop]?.pct;

// Flat values abbreviated: to three significant figures, in K (thousands) and M (millions): 188K, 1.88M; under
// 1,000 as is.
const SHORT = new Intl.NumberFormat('en-US', { notation: 'compact', maximumSignificantDigits: 3 });

/**
 * A value in the game's units as shown: "5%" (one or two decimals, as needed) or "188,213"; with `short`, a flat value
 * is abbreviated ("188K", "1.88M"), a percentage left as it is.
 */
export function formatValue(catalog, prop, v, { short = false } = {}) {
  if (isPct(catalog, prop)) return `${+(v / 100).toFixed(2)}%`;
  return short ? SHORT.format(Math.round(v)) : Math.round(v).toLocaleString('en-US');
}

/**
 * A conditional relic's condition in words, with its number filled in and what one trigger gives
 * ("For every +1 of weapon enhancement, ATK +1,250"), as the wiki shows it. Null for a relic without one.
 */
export function conditionText(catalog, relic, per, format = {}) {
  const t = relic.task;
  if (!t?.tpl) return null;
  const gives = `${propName(catalog, relic.prop)} +${formatValue(catalog, relic.prop, per ?? 0, format)}`;
  return t.tpl.replace('{0}', String(t.per)).replace('{1}', gives).replace(/\{[23]\}/g, '').trim();
}
