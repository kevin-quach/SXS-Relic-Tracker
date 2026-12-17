/**
 * Pure tracker logic: no DOM, no Vue. Every function takes the data set and the saved state.
 *
 * @typedef {import('../data/index.js').TrackerData} TrackerData
 * @typedef {import('../data/index.js').Series} Series
 *
 * @typedef {Object} TrackerState
 * @property {Record<string, 1>} on   ticked boxes, keyed `${series}-${row}-${stat}-${index}`
 * @property {Record<string, number>} n   edited counts, keyed `${series}-${row}-${stat}`
 * @property {Record<string, number|null>} v   edited stat values, keyed `${row}-${stat}` (relic rows) or `s-${row}` (set rows)
 * @property {Record<string, 1>} x   series left out of the totals, keyed by series id
 * @property {boolean} sb   whether set bonuses count
 */

export const MAX_COUNT = 12;

/** The state a new visitor starts with, from defaults.json. @returns {TrackerState} */
export const defaultState = (data) => ({
  on: {},
  n: {},
  v: {},
  x: Object.fromEntries((data.defaults.excludedSeries || []).filter((id) => id in data.seriesById).map((id) => [id, 1])),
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
export const valueKey = (data, rowKey, statKey) => (isSetRow(data, rowKey) ? `s-${rowKey}` : `${rowKey}-${statKey}`);

/** How many boxes a cell has: the edited count if there is one, else the default from series.json. */
export function count(state, series, rowKey, statKey) {
  const o = state.n[cellKey(series.id, rowKey, statKey)];
  return o != null ? toCount(o) : series.counts[rowKey]?.[statKey] || 0;
}

/** The % one box in this row adds to this stat, or null if no value has been set. */
export function rate(data, state, rowKey, statKey) {
  const k = valueKey(data, rowKey, statKey);
  if (k in state.v) return toValue(state.v[k]);
  const d = isSetRow(data, rowKey) ? data.values.set[rowKey] : data.values.relic[rowKey]?.[statKey];
  return d ?? null;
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
 * @returns {{ stats: Record<string, { obtained: number, total: number }>, series: Record<string, { have: number, total: number }> }}
 */
export function computeTotals(data, state) {
  const stats = Object.fromEntries(data.stats.map((s) => [s.key, { obtained: 0, total: 0 }]));
  const series = {};
  for (const g of data.series) {
    let have = 0;
    let total = 0;
    for (const r of rowsOf(data, g)) {
      if (!isIncluded(data, state, g, r)) continue;
      for (const { key: s } of data.stats) {
        const c = count(state, g, r, s);
        const v = rate(data, state, r, s) || 0;
        for (let j = 0; j < c; j++) {
          const y = state.on[`${cellKey(g.id, r, s)}-${j}`] ? 1 : 0;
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
 * The rows to show for a series.
 * Set bonus rows are hidden while set bonuses are off. Apart from that, in edit mode every row
 * shows. Otherwise rows with no boxes are hidden, and with "missing only" so are rows that are
 * left out of the totals or fully ticked.
 */
export function visibleRows(data, state, series, { editMode = false, missingOnly = false } = {}) {
  return rowsOf(data, series).filter((r) => {
    if (!state.sb && isSetRow(data, r)) return false;
    if (editMode) return true;
    const ks = tickKeys(data, state, series, r);
    if (!ks.length) return false;
    return !(missingOnly && (!isIncluded(data, state, series, r) || ks.every((k) => state.on[k])));
  });
}
