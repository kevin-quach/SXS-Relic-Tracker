/**
 * A shared collection as plain data, everything the share page shows (no Vue, no DOM), so anything that draws a
 * share (the page now, an image later) draws the same thing from it.
 *
 * Built only from the core functions in model.js, on a state from decodeShare (or the tracker's own state, for the
 * Share modal's preview): what counts and how it adds up is always the tracker's.
 */
import {
  computeTotals,
  isIncluded,
  isSetRow,
  isUnlocked,
  maxStar,
  progressLine,
  regionKey,
  rowsOf,
  seriesProgress,
  serverProgress,
  starOf,
  tickKeys,
} from '../model.js';

/** n / of as a whole percentage (0 when there's nothing). */
const pct = (n, of) => (of ? Math.round((n / of) * 100) : 0);
const tally = (have = 0, total = 0) => ({ have, total, pct: pct(have, total) });

/** "Aethyris · Starfall Covenant", "Start regions only" or "Custom", as Server progress names it. */
export function progressLabel(data, state) {
  const p = serverProgress(data, state);
  if (p === null) return 'Custom';
  if (p === 0) return 'Start regions only';
  const s = progressLine(data)[p - 1];
  return `${data.regionById[regionKey(s)]?.name ?? ''} · ${s.name}`;
}

/**
 * One counted relic series' boxes, by rarity (Mythic, Legendary, Epic as rows are), relics then set bonuses. A box:
 * { key, seriesId, rowKey, statKey, j, kind: 'relic' | 'set', id (its relic or set, or null), on, star }.
 */
function seriesBoxes(data, state, series) {
  const groups = [];
  for (const r of rowsOf(data, series)) {
    if (!isIncluded(data, state, series, r)) continue;
    const quality = data.rowType[r].quality;
    const set = isSetRow(data, r);
    let g = groups.find((x) => x.quality === quality);
    if (!g) groups.push((g = { quality, relics: [], sets: [] }));
    for (const key of tickKeys(data, state, series, r)) {
      const [, , statKey, j] = key.split('-');
      g[set ? 'sets' : 'relics'].push({
        key,
        seriesId: series.id,
        rowKey: r,
        statKey,
        j: +j,
        kind: set ? 'set' : 'relic',
        id: data.relics.cells[series.id]?.[r]?.[statKey]?.[+j] ?? null,
        on: !!state.on[key],
        star: starOf(data, state, key),
      });
    }
  }
  return groups.filter((g) => g.relics.length || g.sets.length);
}

/**
 * Everything a share shows.
 * @param {{ name: string, server: string, date: Date }} meta
 */
export function buildSnapshot(data, state, meta) {
  const regions = [];
  const relics = { have: 0, total: 0 };
  const sets = { have: 0, total: 0 };
  const byQuality = new Map();
  const stars = Array(maxStar(data) + 1).fill(0); // collected relics at 0★ … awakened

  for (const s of data.series) {
    if (state.x[s.id]) continue;
    const key = regionKey(s);
    if (!isUnlocked(data, state, key)) continue;
    const groups = seriesBoxes(data, state, s);
    if (!groups.length) continue;
    for (const g of groups) {
      const q = byQuality.get(g.quality) ?? { have: 0, total: 0 };
      byQuality.set(g.quality, q);
      for (const b of g.relics) {
        relics.total++;
        q.total++;
        if (!b.on) continue;
        relics.have++;
        q.have++;
        stars[b.star]++;
      }
      for (const b of g.sets) {
        sets.total++;
        if (b.on) sets.have++;
      }
    }
    const { have, total } = seriesProgress(data, state, s);
    if (regions.at(-1)?.key !== key)
      regions.push({ key, regions: [].concat(s.region || []).map((id) => data.regionById[id]).filter(Boolean), series: [] });
    regions.at(-1).series.push({ id: s.id, name: s.name, ...tally(have, total), groups });
  }
  for (const r of regions) {
    const have = r.series.reduce((n, s) => n + s.have, 0);
    Object.assign(r, tally(have, r.series.reduce((n, s) => n + s.total, 0)));
  }

  const totals = computeTotals(data, state).stats;
  return {
    meta,
    sb: state.sb,
    progress: progressLabel(data, state),
    overall: tally(relics.have + sets.have, relics.total + sets.total),
    relics: tally(relics.have, relics.total),
    sets: tally(sets.have, sets.total),
    byQuality: [...byQuality].filter(([, q]) => q.total).map(([quality, q]) => ({ quality, ...tally(q.have, q.total) })),
    stars,
    totals: data.stats.map((s) => ({ key: s.key, label: s.label, ...totals[s.key] })),
    regions,
  };
}
