import { describe, expect, it } from 'vitest';
import { NAME_MAX, SERVER_MAX, decodeShare, encodeShare } from '../../src/core/share/codec.js';
import { buildSnapshot, progressLabel } from '../../src/core/share/snapshot.js';
import { allKeys, computeTotals, defaultState, isSetRow, maxStar, progressLine, regionKey, seriesProgress, setServerProgress } from '../../src/core/model.js';
import { data } from '../../src/data/index.js';
import { fixtureData } from '../helpers/fixture-data.js';

const DATE = new Date(Date.UTC(2026, 11, 21));
// A share link has to fit in a chat message (Discord: 2,000 characters) with the site's address and a few words.
const LINK_ROOM = 1800;
const META = { name: 'Kai ✨ 凯', server: 'EU-3', date: DATE };

// Boxes in the start regions' relic series (always counted): three relics (one at 3★) and a set bonus.
const start = data.series.filter((s) => !defaultState(data).x[s.id]);
const startKeys = allKeys(data, { ...defaultState(data), x: {} }).filter((k) => start.some((s) => k.startsWith(`${s.id}-`)));
const [r1, r2, r3] = startKeys.filter((k) => !isSetRow(data, k.split('-')[1]));
const set1 = startKeys.find((k) => isSetRow(data, k.split('-')[1]));
const sample = () => ({ ...defaultState(data), on: { [r1]: 1, [r2]: 1, [r3]: 1, [set1]: 1 }, st: { [r2]: 3 } });
// The first relic series past the start regions, and its region.
const next = progressLine(data)[0];

/** Every box collected and every relic awakened, with every relic series unlocked. */
const full = () => {
  const s = { ...defaultState(data), x: {} };
  for (const k of allKeys(data, s)) {
    s.on[k] = 1;
    const row = k.split('-')[1];
    if (!isSetRow(data, row)) s.st[k] = maxStar(data);
  }
  return s;
};

describe('share codes', () => {
  it('round-trip ticks, stars, name, server, date and set bonuses', () => {
    const code = encodeShare(data, sample(), META);
    expect(code.startsWith('S1.')).toBe(true);
    const out = decodeShare(code, data);
    expect(out.skipped).toEqual([]);
    expect(out.meta).toEqual(META);
    expect(out.state.on).toEqual(sample().on);
    expect(out.state.st).toEqual(sample().st);
    expect(out.state.x).toEqual(sample().x);
    expect(out.state.sb).toBe(true);
    const off = decodeShare(encodeShare(data, { ...sample(), sb: false }, META), data);
    expect(off.state.sb).toBe(false);
  });

  it('round-trip a full collection, in a link short enough for a chat', () => {
    const code = encodeShare(data, full(), META);
    expect(code.length).toBeLessThan(LINK_ROOM);
    const out = decodeShare(code, data);
    expect(out.state.on).toEqual(full().on);
    expect(out.state.st).toEqual(full().st);
    expect(out.state.x).toEqual({});
  });

  it('only share what the tracker counts, at the site’s counts', () => {
    const locked = allKeys(data, { ...defaultState(data), x: {} }).find((k) => k.startsWith(`${next.id}-`));
    const cell = r1.split('-').slice(0, 3).join('-');
    const state = { ...sample(), on: { ...sample().on, [locked]: 1 }, n: { [cell]: 0 } };
    const out = decodeShare(encodeShare(data, state, META), data);
    expect(out.state.on[locked]).toBeUndefined(); // a switched-off relic series isn't shared
    expect(out.state.on[r1]).toBe(1); // admin edits to counts aren't shared
    expect(out.state.n).toEqual({});
  });

  it('cap the name and server, and trim them', () => {
    const out = decodeShare(encodeShare(data, sample(), { name: `  ${'é'.repeat(50)} `, server: 'x'.repeat(40), date: DATE }), data);
    expect(out.meta.name).toBe('é'.repeat(NAME_MAX));
    expect(out.meta.server).toBe('x'.repeat(SERVER_MAX));
    expect(decodeShare(encodeShare(data, sample(), { date: DATE }), data).meta).toEqual({ name: '', server: '', date: DATE });
  });

  it('skip a relic series whose boxes changed, or that no longer exists, and keep the rest', () => {
    const d = fixtureData();
    const state = { ...defaultState(d), on: { 'one-m-aa-0': 1, 'two-m-aa-0': 1 }, st: { 'two-m-aa-0': 2 } };
    const code = encodeShare(d, state, META);
    const changed = fixtureData();
    changed.seriesById.one.counts.m.aa = 3;
    expect(decodeShare(code, changed)).toMatchObject({ skipped: ['One'], state: { on: { 'two-m-aa-0': 1 }, st: { 'two-m-aa-0': 2 }, x: { one: 1 } } });
    const gone = fixtureData();
    gone.series.splice(0, 1);
    delete gone.seriesById.one;
    expect(decodeShare(code, gone)).toMatchObject({ skipped: ['one'], state: { on: { 'two-m-aa-0': 1 } } });
  });

  it('reject anything that isn’t a share code', () => {
    const code = encodeShare(data, sample(), META);
    expect(decodeShare(code.slice(0, -1) + (code.at(-1) === 'a' ? 'b' : 'a'), data)).toBeNull();
    expect(decodeShare(`RELIC${code.slice(2)}`, data)).toBeNull();
    expect(decodeShare('', data)).toBeNull();
    expect(decodeShare(undefined, data)).toBeNull();
    expect(decodeShare('S1.AAAA.zz', data)).toBeNull();
  });

  it('ignore whitespace from copy and paste', () => {
    const code = encodeShare(data, sample(), META);
    expect(decodeShare(` ${code.slice(0, 10)}\n${code.slice(10)} `, data).meta).toEqual(META);
  });
});

describe('snapshots', () => {
  const tracked = () => {
    const s = sample();
    setServerProgress(data, s, 1);
    return s;
  };

  it('count what the tracker counts', () => {
    const state = tracked();
    const snap = buildSnapshot(data, state, META);
    expect(snap.meta).toBe(META);
    const totals = computeTotals(data, state).stats;
    for (const t of snap.totals) expect(t).toMatchObject(totals[t.key]);
    for (const r of snap.regions)
      for (const s of r.series.filter((x) => x.released))
        expect({ have: s.have, total: s.total }).toEqual(seriesProgress(data, state, data.seriesById[s.id]));
    const sum = (k) => snap.regions.flatMap((r) => r.series).filter((s) => s.released).reduce((n, s) => n + s[k], 0);
    expect(snap.overall.have).toBe(sum('have'));
    expect(snap.overall.total).toBe(sum('total'));
    expect(snap.relics.have + snap.sets.have).toBe(snap.overall.have);
    expect(snap.byQuality.reduce((n, q) => n + q.total, 0)).toBe(snap.relics.total);
    expect(snap.stars.reduce((a, b) => a + b, 0)).toBe(snap.relics.have);
    expect(snap.stars[3]).toBe(1);
  });

  it('show the regions with a relic series tracked, all their relic series in page order', () => {
    const state = tracked();
    const snap = buildSnapshot(data, state, META);
    const ids = snap.regions.flatMap((r) => r.series.map((s) => s.id));
    expect(ids).toEqual(data.series.map((s) => s.id).filter((id) => ids.includes(id)));
    expect(ids).toContain(next.id);
    // Each shown region whole: every relic series of it, released exactly when tracked.
    for (const r of snap.regions) {
      expect(r.series.map((s) => s.id)).toEqual(data.series.filter((s) => regionKey(s) === r.key).map((s) => s.id));
      for (const s of r.series) expect(s.released).toBe(!state.x[s.id]);
    }
    const keys = snap.regions.map((r) => r.key);
    expect(keys).toContain(regionKey(next));
    expect(keys).not.toContain(regionKey(progressLine(data).find((s) => regionKey(s) !== regionKey(next))));
  });

  // Partway into a region with more than one relic series: its first unlocked, the rest not yet.
  const line = progressLine(data);
  const at = line.findIndex((s, i) => line.filter((t) => regionKey(t) === regionKey(s)).length > 1 && line.findIndex((t) => regionKey(t) === regionKey(s)) === i);
  const partway = () => {
    const s = sample();
    setServerProgress(data, s, at + 1);
    return s;
  };

  it('show a region’s relic series not reached yet as not released, without boxes or counts', () => {
    const state = partway();
    const snap = buildSnapshot(data, state, META);
    const region = snap.regions.find((r) => r.key === regionKey(line[at]));
    const later = region.series.filter((s) => !s.released);
    expect(later.length).toBeGreaterThan(0);
    for (const s of later) expect(s).toEqual({ id: s.id, name: data.seriesById[s.id].name, released: false });
    const released = region.series.filter((s) => s.released);
    expect(region.total).toBe(released.reduce((n, s) => n + s.total, 0));
  });

  it('leave out relic series the link couldn’t read (the page names them)', () => {
    const state = partway();
    const region = buildSnapshot(data, state, META).regions.find((r) => r.key === regionKey(line[at]));
    const later = region.series.find((s) => !s.released);
    const again = buildSnapshot(data, state, META, [later.name]).regions.find((r) => r.key === regionKey(line[at]));
    expect(again.series.map((s) => s.id)).not.toContain(later.id);
  });

  it('show each set once, its bonuses in order, with the highest collected', () => {
    const state = tracked();
    // Sylvan Relics' legendary set 60102: 3-star (Crit RES) and awakened (DMG RES); 3-star collected.
    state.on['syl-l3-cs-1'] = 1;
    const snap = buildSnapshot(data, state, META);
    const syl = snap.regions.flatMap((r) => r.series).find((s) => s.id === 'syl');
    const leg = syl.groups.find((g) => g.quality === 'Legendary');
    const set = leg.sets.find((x) => x.id === '60102');
    expect(set.tiers.map((t) => [t.key, t.label, t.on])).toEqual([
      ['syl-l3-cs-1', '3-star', true],
      ['syl-la-dr-1', 'Awakened', false],
    ]);
    expect([set.have, set.top]).toEqual([1, 0]);
    // Each set once: as many entries as sets, as many tiers in all as set bonus boxes.
    const all = snap.regions.flatMap((r) => r.series).filter((s) => s.released).flatMap((s) => s.groups).flatMap((g) => g.sets);
    expect(new Set(all.map((x) => x.seriesId + x.id)).size).toBe(all.length);
    expect(all.reduce((n, x) => n + x.tiers.length, 0)).toBe(snap.sets.total);
    expect(all.reduce((n, x) => n + x.have, 0)).toBe(snap.sets.have);
  });

  it('leave set bonuses out while they’re off', () => {
    const snap = buildSnapshot(data, { ...sample(), sb: false }, META);
    expect(snap.sets.total).toBe(0);
    expect(snap.regions.flatMap((r) => r.series).filter((s) => s.released).flatMap((s) => s.groups).every((g) => !g.sets.length)).toBe(true);
  });

  it('name the server progress', () => {
    expect(progressLabel(data, sample())).toBe('Start regions only');
    expect(progressLabel(data, tracked())).toBe(`${data.regionById[regionKey(next)].name} · ${next.name}`);
    expect(progressLabel(data, { ...sample(), x: {} })).not.toBe('Custom');
  });
});
