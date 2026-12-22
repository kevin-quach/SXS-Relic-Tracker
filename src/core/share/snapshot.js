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
 * One counted relic series' boxes, by rarity (Mythic, Legendary, Epic as rows are): its relics, then its sets.
 * A relic: { key, seriesId, rowKey, statKey, j, kind: 'relic', id (or null), on, star }.
 * A set is one entry for all its bonuses (unlike the tracker, where each is a box in its stat's column):
 * { key, seriesId, kind: 'set', id, tiers, have, top }, `tiers` its bonus boxes in row order (complete, 3-star,
 * awakened; the same shape as a relic's, with `label`), `have` how many are collected and `top` the highest collected
 * (its index in tiers; -1 for none).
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
  for (const g of groups) g.sets = mergeSets(data, g.sets);
  return groups.filter((g) => g.relics.length || g.sets.length);
}

/** A rarity's set bonus boxes as one entry per set, in the order its sets first appear. */
function mergeSets(data, boxes) {
  const byId = new Map();
  for (const b of boxes) {
    const id = b.id ?? b.key; // a box with no set behind it stays on its own
    if (!byId.has(id)) byId.set(id, { key: b.key, seriesId: b.seriesId, kind: 'set', id: b.id, tiers: [] });
    byId.get(id).tiers.push({ ...b, label: data.rowType[b.rowKey].label });
  }
  return [...byId.values()].map((s) => ({
    ...s,
    have: s.tiers.filter((t) => t.on).length,
    top: s.tiers.findLastIndex((t) => t.on),
  }));
}

/**
 * Everything a share shows. A region shows when it has a relic series the share tracks, with all its relic series in
 * order: the ones not tracked (beyond the sharer's server progress) as { id, name, released: false }, no boxes, so the
 * region reads whole. `skipped` (decodeShare's: names, or ids) are relic series the link has but couldn't read: left
 * out, since the page names them already.
 * @param {{ name: string, server: string, date: Date }} meta
 */
export function buildSnapshot(data, state, meta, skipped = []) {
  const regions = [];
  const relics = { have: 0, total: 0 };
  const sets = { have: 0, total: 0 };
  const byQuality = new Map();
  const stars = Array(maxStar(data) + 1).fill(0); // collected relics at 0★ … awakened

  const regionOf = (s, key) => {
    if (regions.at(-1)?.key !== key)
      regions.push({ key, regions: [].concat(s.region || []).map((id) => data.regionById[id]).filter(Boolean), series: [] });
    return regions.at(-1);
  };
  for (const s of data.series) {
    const key = regionKey(s);
    if (state.x[s.id]) {
      if (!skipped.includes(s.name) && !skipped.includes(s.id)) regionOf(s, key).series.push({ id: s.id, name: s.name, released: false });
      continue;
    }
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
      for (const s of g.sets) {
        sets.total += s.tiers.length;
        sets.have += s.have;
      }
    }
    const { have, total } = seriesProgress(data, state, s);
    regionOf(s, key).series.push({ id: s.id, name: s.name, released: true, ...tally(have, total), groups });
  }
  // Regions with nothing tracked go; the rest count what's released.
  const shown = regions.filter((r) => r.series.some((s) => s.released));
  for (const r of shown) {
    const out = r.series.filter((s) => s.released);
    Object.assign(r, tally(out.reduce((n, s) => n + s.have, 0), out.reduce((n, s) => n + s.total, 0)));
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
    regions: shown,
  };
}
