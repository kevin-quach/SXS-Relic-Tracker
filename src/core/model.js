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
 * Whether a relic series (by id) can be switched off: a known one that isn't a start series. Start series are always
 * unlocked, so they always count: their cards have no switch, and saved progress or codes can't switch them off.
 */
export const switchable = (data, id) => id in data.seriesById && !isStartSeries(data, data.seriesById[id]);

/**
 * The relic series a region's progress (Tracking menu) steps through, in unlock order (series.json order): those of
 * that region alone, or, for a region that only has shared relic series, every one it's in.
 */
export function regionSeries(data, region) {
  const own = data.series.filter((s) => regionKey(s) === region);
  return own.length ? own : data.series.filter((s) => [].concat(s.region || []).includes(region));
}

const setCounted = (state, series, on) => (on ? delete state.x[series.id] : (state.x[series.id] = 1));
const isStartRegion = (data, region) => !data.defaults.startRegions?.length || data.defaults.startRegions.includes(region);
const isShared = (series) => [].concat(series.region || []).length > 1;

/**
 * A server unlocks relic series in one line: the start regions' all at once, then region by region in map order
 * (regions.json), each region's relic series in series.json order. This is that line after the start: the relic
 * series a server's progress steps through (shared ones aren't on it: they follow their regions).
 */
export const progressLine = (data) =>
  data.regions.filter((r) => !isStartRegion(data, r.id)).flatMap((r) => regionSeries(data, r.id).filter((s) => !isShared(s)));

/** Whether a region has been reached: a start region, or one with any of its relic series on. */
const isReached = (data, state, region) =>
  isStartRegion(data, region) || regionSeries(data, region).some((s) => !isShared(s) && !state.x[s.id]);

/**
 * Whether a region banner's regions have all been reached (by its key: "aqualis", or "aqualis+loong-haven" for a
 * shared banner). A banner not unlocked yet goes under the "Not yet unlocked" divider, and Server progress folds and unfolds it.
 */
export const isUnlocked = (data, state, key) => key.split('+').every((r) => isReached(data, state, r));

/** What state.x is at progress p: the start's relic series and the line's first p on; shared ones once all their regions are reached. */
function progressX(data, p) {
  const line = progressLine(data);
  const reached = new Set(data.regions.filter((r) => isStartRegion(data, r.id)).map((r) => r.id));
  line.slice(0, p).forEach((s) => reached.add(regionKey(s)));
  const off = (s) =>
    isShared(s) ? ![].concat(s.region).every((r) => reached.has(r)) : !isStartSeries(data, s) && line.indexOf(s) >= p;
  return Object.fromEntries(data.series.filter(off).map((s) => [s.id, 1]));
}

/**
 * How far a server has got: p, how many relic series of the progress line are unlocked (0 = only the start), or null
 * (Custom) when what's switched on isn't one point of the line (relic series switched by hand on their cards).
 */
export function serverProgress(data, state) {
  const line = progressLine(data);
  const p = line.filter((s) => !state.x[s.id]).length;
  const want = progressX(data, p);
  return data.series.every((s) => !!state.x[s.id] === !!want[s.id]) ? p : null;
}

/** Sets how far a server has got (state.x): everything up to the line's p-th relic series on, the rest off. */
export function setServerProgress(data, state, p) {
  state.x = progressX(data, p);
}

/**
 * A region's season: each season opens one region, in map order after the start regions (Aqualis is Season 1).
 * Null for a start region (they're just "Start").
 */
export function regionSeason(data, region) {
  if (isStartRegion(data, region)) return null;
  return data.regions.filter((r) => !isStartRegion(data, r.id)).findIndex((r) => r.id === region) + 1;
}

/** A region's relic series (its own, not shared), each on or off, and its season, for the list under Server progress. */
export function regionStatus(data, state, region) {
  const list = regionSeries(data, region).filter((s) => !isShared(s));
  const flags = list.map((s) => !state.x[s.id]);
  return { start: isStartRegion(data, region), season: regionSeason(data, region), flags, on: flags.filter(Boolean).length, total: list.length };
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
/** The relic series a tick key (`syl-m-cr-0`) belongs to: its first part. */
export const seriesOfKey = (key) => key.split('-')[0];

/**
 * Collects a box (in state.on). Having it means the server has got that far, so a switched-off relic series is
 * switched on with everything before it on the progress line (for a shared one: up to each of its regions' first
 * relic series), and shared relic series whose regions are all reached by that are switched on too. It only ever
 * switches on, never off: anything switched off by hand before that stays as it is unless it's on the way.
 */
export function collect(data, state, key) {
  state.on[key] = 1;
  const series = data.seriesById[seriesOfKey(key)];
  if (!series || !state.x[series.id]) return;
  const line = progressLine(data);
  const regions = [].concat(series.region || []);
  const was = new Set(data.regions.filter((r) => isReached(data, state, r.id)).map((r) => r.id));
  // Everything up to it: the line up to this relic series, or up to the first of each of its regions.
  const upTo = isShared(series)
    ? Math.max(0, ...regions.map((r) => line.findIndex((s) => regionKey(s) === r) + 1))
    : line.indexOf(series) + 1;
  line.slice(0, upTo).forEach((s) => setCounted(state, s, true));
  setCounted(state, series, true);
  for (const s of data.series) {
    const rs = [].concat(s.region || []);
    if (isShared(s) && rs.every((r) => isReached(data, state, r)) && !rs.every((r) => was.has(r))) setCounted(state, s, true);
  }
}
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
 * What a click or tap does to a box: its next star level, or null to uncollect it. A relic goes off → 0★ → 1★ …
 * → maxStar (awakened) and stays there (one click too many would lose all its stars: removing it is a right-click,
 * prevTap, or the details' Collected button); a set (no stars, nothing to lose) toggles off ↔ on (0).
 */
export function nextTap(isRelic, on, star, maxStar) {
  if (!on) return 0;
  if (!isRelic) return null;
  return Math.min(star + 1, maxStar);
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
 * Totals per stat (never filtered: special stats are account-wide).
 *   obtained / total  the % from ticked boxes / all boxes, at 0★
 *   bonus             the extra % that ticked relics' stars and awakening add on top of obtained
 * @returns {{ stats: Record<string, { obtained: number, total: number, bonus: number }> }}
 */
export function computeTotals(data, state) {
  const stats = Object.fromEntries(data.stats.map((s) => [s.key, { obtained: 0, total: 0, bonus: 0 }]));
  for (const g of data.series) {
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
        }
      }
    }
  }
  return { stats };
}

/**
 * A relic series' progress, its card's "12 / 40": boxes collected out of those that count (none when it's switched
 * off; no set rows while set bonuses are off), and of those only what the element, rarity and stat filters show
 * (`elements`, `qualities`, `stats`; empty shows all, as in visibleRows), so having everything you can see reads as
 * done. Missing only isn't one of them: it hides what you have, so it would always read 0.
 * @returns {{ have: number, total: number }}
 */
export function seriesProgress(data, state, series, { elements = [], qualities = [], stats = [] } = {}) {
  let have = 0;
  let total = 0;
  for (const r of rowsOf(data, series)) {
    if (!isIncluded(data, state, series, r)) continue;
    if (qualities.length && !qualities.includes(data.rowType[r].quality)) continue;
    for (const { key: s } of data.stats) {
      if (stats.length && !stats.includes(s)) continue;
      const c = count(state, series, r, s);
      for (let j = 0; j < c; j++) {
        if (!boxShown(data, series.id, r, s, j, elements)) continue;
        total++;
        if (state.on[`${cellKey(series.id, r, s)}-${j}`]) have++;
      }
    }
  }
  return { have, total };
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
 * Whether Missing only hides a box (its tick key): it's collected, and not one of `kept`, those collected since
 * the filter was switched on (they stay, so stars can still be added and their details stay open).
 */
export const collectedHidden = (state, key, kept) => !!state.on[key] && !kept?.has(key);

/**
 * The rows to show for a series.
 * Set bonus rows are hidden while set bonuses are off. Apart from that, in edit mode every row
 * shows; otherwise rows with no boxes are hidden, and so are rows of a rarity not picked in the rarity filter
 * (`qualities`; empty shows all) and rows with no box left by the stat filter (`stats`, stat keys; empty shows all),
 * the element filter or Missing only (`hideCollected`, with `kept`: collectedHidden).
 */
export function visibleRows(data, state, series, { editMode = false, elements = [], qualities = [], stats = [], hideCollected = false, kept } = {}) {
  return rowsOf(data, series).filter((r) => {
    if (!state.sb && isSetRow(data, r)) return false;
    if (editMode) return true;
    if (qualities.length && !qualities.includes(data.rowType[r].quality)) return false;
    return data.stats.some((s) => {
      if (stats.length && !stats.includes(s.key)) return false;
      const n = count(state, series, r, s.key);
      for (let j = 0; j < n; j++) {
        const hidden = hideCollected && collectedHidden(state, `${cellKey(series.id, r, s.key)}-${j}`, kept);
        if (!hidden && boxShown(data, series.id, r, s.key, j, elements)) return true;
      }
      return false;
    });
  });
}
