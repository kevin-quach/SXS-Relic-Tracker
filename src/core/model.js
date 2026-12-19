/**
 * Pure tracker logic: no DOM, no Vue. Every function takes the data set and the saved state.
 *
 * @typedef {import('../data/index.js').TrackerData} TrackerData
 * @typedef {import('../data/index.js').Series} Series
 *
 * @typedef {Object} TrackerState
 * @property {Record<string, 1>} on   ticked boxes, keyed `${series}-${row}-${stat}-${index}`
 * @property {Record<string, number>} n   edited counts, keyed `${series}-${row}-${stat}`
 * @property {Record<string, number|null>} v   edited stat values, keyed `${row}-${stat}`
 * @property {Record<string, number>} st   star level of ticked relics (1–5, 6 = awakened), keyed like `on`; 0★ is left out
 * @property {Record<string, 1>} x   series left out of the totals, keyed by series id
 * @property {boolean} sb   whether set bonuses count
 */

export const MAX_COUNT = 12;

/** A relic series' region key: its region ids joined with "+", e.g. "verdantglade+cinder-ridge". */
export const regionKey = (series) => [].concat(series.region || []).join('+');

/**
 * Whether a relic series is available from the start, like on a new server: all its regions are in
 * defaults.json `startRegions` (every series is, when that list is missing or empty).
 */
export function isStartSeries(data, series) {
  const start = data.defaults.startRegions;
  return !start?.length || [].concat(series.region || []).every((r) => start.includes(r));
}

/**
 * The relic series a region's switch (Tracking menu) stands for: those of that region alone, or, for a region
 * that only has shared relic series, every one it's in.
 */
export function regionSeries(data, region) {
  const own = data.series.filter((s) => regionKey(s) === region);
  return own.length ? own : data.series.filter((s) => [].concat(s.region || []).includes(region));
}

/** How many of a region's relic series (regionSeries) are switched on: { on, total }. */
export function regionStatus(data, state, region) {
  const list = regionSeries(data, region);
  return { on: list.filter((s) => !state.x[s.id]).length, total: list.length };
}

/**
 * Switches a region on or off (in state.x): all of its relic series, and the shared relic series it's part of.
 * A shared relic series needs all its regions, as on a new server (isStartSeries): it's switched on once every
 * one of its regions is fully on, and off with any of them.
 */
export function setRegionCounted(data, state, region, counted) {
  const set = (s, on) => (on ? delete state.x[s.id] : (state.x[s.id] = 1));
  for (const s of regionSeries(data, region)) set(s, counted);
  const full = (r) => {
    const { on, total } = regionStatus(data, state, r);
    return on === total;
  };
  for (const s of data.series) {
    const regions = [].concat(s.region || []);
    if (regions.length > 1 && regions.includes(region)) set(s, counted && regions.every(full));
  }
}

/** The region keys hidden from the start: those of every relic series that isn't a start series. */
export const startHiddenRegions = (data) => [
  ...new Set(data.series.filter((s) => !isStartSeries(data, s)).map(regionKey)),
];

/**
 * The state a new visitor starts with, and what Reset goes back to (keeping edited counts and values):
 * nothing ticked, set bonuses as in defaults.json, and only the start regions' relic series switched on.
 * @returns {TrackerState}
 */
export const defaultState = (data) => ({
  on: {},
  n: {},
  v: {},
  st: {},
  x: Object.fromEntries(data.series.filter((s) => !isStartSeries(data, s)).map((s) => [s.id, 1])),
  sb: data.defaults.setBonuses !== false,
});

/** A non-negative number, or null for blank / invalid input. */
export const toValue = (x) => (x === '' || x == null || !Number.isFinite(+x) ? null : Math.max(0, +x));

/** Clamp anything to a whole count between 0 and MAX_COUNT. */
export const toCount = (x) => Math.min(MAX_COUNT, Math.max(0, Math.floor(+x) || 0));

export const isSetRow = (data, rowKey) => data.rowType[rowKey]?.kind === 'set';

/** The rows a series shows, in row-types order (this order is part of the export code format). */
export const rowsOf = (data, series) => data.rowTypes.filter((r) => series.rows.includes(r.key)).map((r) => r.key);

export const cellKey = (seriesId, rowKey, statKey) => `${seriesId}-${rowKey}-${statKey}`;
export const valueKey = (rowKey, statKey) => `${rowKey}-${statKey}`;

/** The highest star level: awakened. */
export const maxStar = (data) => data.stars.length - 1;

/** Clamp anything to a whole star level between 0 and maxStar. */
export const toStar = (data, x) => Math.min(maxStar(data), Math.max(0, Math.floor(+x) || 0));

/** How much a relic's value is multiplied by at a star level (1 at 0★). */
export const starMultiplier = (data, star) => data.stars[toStar(data, star)] ?? 1;

/** The star level of a box (0 for none, for set rows, and for boxes that aren't ticked). */
export const starOf = (data, state, key) => (state.on[key] ? toStar(data, state.st[key]) : 0);

/** How many boxes a cell has: the edited count if there is one, else the default from series.json. */
/**
 * What a click or tap does to a box. Returns its next star level, or null for unticked.
 * A relic goes off → 0★ → 1★ … → maxStar (awakened) → off; a set (no stars) goes off ↔ on (0).
 */
export function nextTap(isRelic, on, star, maxStar) {
  if (!on) return 0;
  if (!isRelic || star >= maxStar) return null;
  return star + 1;
}

/**
 * What a right-click does to a ticked box: one star back, or null to untick it (from 0★, or a set).
 * An unticked box stays as it is; the caller doesn't call this for one.
 */
export const prevTap = (star) => (star > 0 ? star - 1 : null);

export function count(state, series, rowKey, statKey) {
  const o = state.n[cellKey(series.id, rowKey, statKey)];
  return o != null ? toCount(o) : series.counts[rowKey]?.[statKey] || 0;
}

/** The % one box in this row adds to this stat, or null if no value has been set. */
export function rate(data, state, rowKey, statKey) {
  const k = valueKey(rowKey, statKey);
  if (k in state.v) return toValue(state.v[k]);
  return data.values[rowKey]?.[statKey] ?? null;
}

/** Tick keys for one row, in stat then index order. */
export function tickKeys(data, state, series, rowKey) {
  const out = [];
  for (const { key: s } of data.stats) {
    const c = count(state, series, rowKey, s);
    for (let j = 0; j < c; j++) out.push(`${cellKey(series.id, rowKey, s)}-${j}`);
  }
  return out;
}

/** Tick keys for one series, in row then stat then index order. */
export const seriesKeys = (data, state, series) => rowsOf(data, series).flatMap((r) => tickKeys(data, state, series, r));

/** Every tick key in the tracker. */
export const allKeys = (data, state) => data.series.flatMap((s) => seriesKeys(data, state, s));

/** Whether a row counts toward the totals. */
export const isIncluded = (data, state, series, rowKey) => !state.x[series.id] && (state.sb || !isSetRow(data, rowKey));

/**
 * Totals per stat and progress per series.
 *   obtained / total  the % from ticked boxes / all boxes, at 0★
 *   bonus             the extra % that ticked relics' stars add on top of obtained
 * @returns {{ stats: Record<string, { obtained: number, total: number, bonus: number }>, series: Record<string, { have: number, total: number }> }}
 */
export function computeTotals(data, state) {
  const stats = Object.fromEntries(data.stats.map((s) => [s.key, { obtained: 0, total: 0, bonus: 0 }]));
  const series = {};
  for (const g of data.series) {
    let have = 0;
    let total = 0;
    for (const r of rowsOf(data, g)) {
      if (!isIncluded(data, state, g, r)) continue;
      for (const { key: s } of data.stats) {
        const c = count(state, g, r, s);
        const v = rate(data, state, r, s) || 0;
        const relicRow = !isSetRow(data, r);
        for (let j = 0; j < c; j++) {
          const k = `${cellKey(g.id, r, s)}-${j}`;
          const y = state.on[k] ? 1 : 0;
          if (y && relicRow && state.st[k]) stats[s].bonus += v * (starMultiplier(data, state.st[k]) - 1);
          stats[s].obtained += y * v;
          stats[s].total += v;
          have += y;
          total++;
        }
      }
    }
    series[g.id] = { have, total };
  }
  return { stats, series };
}

/**
 * What makes up one stat's total, by row type (in row-types order): only rows that count toward the totals
 * and have boxes for the stat. The figures add up to that stat's entry in computeTotals.
 *   boxes   { series, key, j } for each box, in series order
 *   have    how many of them are ticked
 * @returns {{ row: string, boxes: { series: string, key: string, j: number }[], have: number, obtained: number, total: number, bonus: number }[]}
 */
export function statBreakdown(data, state, statKey) {
  const rows = [];
  for (const { key: r, kind } of data.rowTypes) {
    const v = rate(data, state, r, statKey) || 0;
    const out = { row: r, boxes: [], have: 0, obtained: 0, total: 0, bonus: 0 };
    for (const g of data.series) {
      if (!g.rows.includes(r) || !isIncluded(data, state, g, r)) continue;
      const c = count(state, g, r, statKey);
      for (let j = 0; j < c; j++) {
        const key = `${cellKey(g.id, r, statKey)}-${j}`;
        out.boxes.push({ series: g.id, key, j });
        out.total += v;
        if (!state.on[key]) continue;
        out.have++;
        out.obtained += v;
        if (kind === 'relic' && state.st[key]) out.bonus += v * (starMultiplier(data, state.st[key]) - 1);
      }
    }
    if (out.boxes.length) rows.push(out);
  }
  return rows;
}

/** The elements of a box: its relic's, or for a set box its relics' (almost always one). [] when it has none. */
export function boxElements(data, seriesId, rowKey, statKey, j) {
  const id = data.relics.cells[seriesId]?.[rowKey]?.[statKey]?.[j];
  const ids = isSetRow(data, rowKey) ? (data.relics.sets[id]?.relics ?? []) : [id];
  return [...new Set(ids.map((i) => data.relics.relics[i]?.element).filter(Boolean))];
}

/**
 * Whether a box shows under the element filter (a list of element names; empty shows everything). A box shows
 * when any of its elements is picked; a box with no relic behind it doesn't show while filtering.
 */
export function boxShown(data, seriesId, rowKey, statKey, j, elements) {
  return !elements?.length || boxElements(data, seriesId, rowKey, statKey, j).some((e) => elements.includes(e));
}

/**
 * The rows to show for a series.
 * Set bonus rows are hidden while set bonuses are off. Apart from that, in edit mode every row
 * shows; otherwise rows with no boxes are hidden, and so are rows of a rarity not picked in the rarity filter
 * (`qualities`; empty shows all) and rows with no box left by the element filter.
 */
export function visibleRows(data, state, series, { editMode = false, elements = [], qualities = [] } = {}) {
  return rowsOf(data, series).filter((r) => {
    if (!state.sb && isSetRow(data, r)) return false;
    if (editMode) return true;
    if (qualities.length && !qualities.includes(data.rowType[r].quality)) return false;
    return data.stats.some((s) => {
      const n = count(state, series, r, s.key);
      for (let j = 0; j < n; j++) if (boxShown(data, series.id, r, s.key, j, elements)) return true;
      return false;
    });
  });
}
