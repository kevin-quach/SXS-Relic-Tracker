import { describe, expect, it } from 'vitest';
import catalog from '../../src/data/catalog.json';
import { data } from '../../src/data/index.js';
import { conditionText, formatValue, maxHits, relicValue } from '../../src/core/collection/value.js';
import {
  OTHER,
  OTHER_ID,
  buildRows,
  cleanFilters,
  STAT_PRESET_PROPS,
  collectionSummary,
  filterCount,
  filterRows,
  matches,
  nextSort,
  noFilters,
  pageList,
  pageOf,
  selectRange,
  sortRows,
  statSummary,
} from '../../src/core/collection/table.js';

const relic = (id) => catalog.relics.find((r) => r.id === id);
const L28 = { level: 28, season: null, seasonLevel: 0 };

describe('relic values (core/collection/value.js), as the wiki works them out', () => {
  it('a special stat relic: 5% at 0★, ×2 at 5★, ×4 awakened', () => {
    const r = relic('61301'); // Nymph's Sword Hilt, Mythic Crit Rate
    expect(relicValue(catalog, r, { ...L28, star: 0 })).toMatchObject({ base: 500, total: 500 });
    expect(formatValue(catalog, r.prop, relicValue(catalog, r, { ...L28, star: 5 }).total)).toBe('10%');
    expect(formatValue(catalog, r.prop, relicValue(catalog, r, { ...L28, star: 6 }).total)).toBe('20%');
    expect(formatValue(catalog, r.prop, 1250, { short: true })).toBe('12.5%');
  });

  it('a flat stat relic, raised by the season bonus at its season level', () => {
    const r = relic('61405'); // Everburn Throne, Mythic ATK
    expect(relicValue(catalog, r, { ...L28, star: 0 }).base).toBe(179251);
    expect(relicValue(catalog, r, { level: 28, season: 1306, seasonLevel: 18, star: 0 }).base).toBe(1884483);
    // No season picked: the season level doesn't count.
    expect(relicValue(catalog, r, { level: 28, season: null, seasonLevel: 18 }).base).toBe(179251);
    expect(formatValue(catalog, r.prop, 179251)).toBe('179,251');
    expect(formatValue(catalog, r.prop, 500000, { short: true })).toBe('500K');
    expect(formatValue(catalog, r.prop, 179251, { short: true })).toBe('179K');
    expect(formatValue(catalog, r.prop, 1884483, { short: true })).toBe('1.88M');
    expect(formatValue(catalog, r.prop, 64, { short: true })).toBe('64');
  });

  it('a conditional relic counts every trigger up to its limit, rounding per trigger down', () => {
    const r = relic('61001'); // Prime Dynamo: limit 46 from relic level 16 on
    expect(maxHits(r, 28)).toBe(46);
    expect(maxHits(r, 1)).toBe(6);
    expect(relicValue(catalog, r, { ...L28, star: 0 })).toEqual({ base: 188186, total: 188186, per: 4091, hits: 46 });
    expect(relicValue(catalog, r, { ...L28, star: 5 })).toMatchObject({ total: 376418, per: 8183 });
    expect(conditionText(catalog, r, 4091)).toBe('For every Boots ×2 dismantled, ATK +4,091');
  });
});

describe('the star table (core/collection/table.js)', () => {
  const rows = buildRows(catalog, data);
  const none = () => false;

  it('has a row for every relic, with its region and relic series', () => {
    expect(rows).toHaveLength(catalog.relics.length);
    const hilt = rows.find((r) => r.id === '61301');
    expect(hilt.seriesName).toBe(data.seriesById[hilt.relic.series].name);
    expect(rows.find((r) => !r.relic.series).region).toBe(OTHER);
  });

  it('covers every relic the Special Stat Summary has', () => {
    const ids = new Set(catalog.relics.map((r) => r.id));
    for (const id of Object.keys(data.relics.relics)) expect(ids.has(id), id).toBe(true);
  });

  it('searches every word, in any case', () => {
    const hilt = rows.find((r) => r.id === '61301');
    expect(matches(hilt, 'SWORD crit')).toBe(true);
    expect(matches(hilt, 'sword block')).toBe(false);
    expect(matches(hilt, '  ')).toBe(true);
  });

  it('filters by rarity, stats (several) and status', () => {
    const f = { ...noFilters(), qualities: ['Rare'] };
    expect(filterRows(rows, f, '', none).every((r) => r.relic.quality === 'Rare')).toBe(true);
    const crit = filterRows(rows, { ...noFilters(), stats: ['CritRatePercent', 'Attack'] }, '', none);
    expect(new Set(crit.map((r) => r.relic.prop))).toEqual(new Set(['CritRatePercent', 'Attack']));
    expect(filterRows(rows, { ...noFilters(), status: 'collected' }, '', none)).toHaveLength(0);
    expect(filterCount({ ...noFilters(), qualities: ['Rare', 'Epic'], status: 'missing', stats: ['Attack', 'Speed'] })).toBe(4);
    // Saved filters from before (one stat, a type) come back clean.
    expect(cleanFilters({ stat: 'Attack', type: 'plain', status: 'nope', elements: ['Fire', 3] })).toEqual({ ...noFilters(), elements: ['Fire'] });
    expect(STAT_PRESET_PROPS.find((p) => p.name === 'Offense').options).toContain('CritRatePercent');
  });

  it('sorts both ways, ties by relic series, rarity, id', () => {
    const ctx = { value: () => 0, stars: (r) => (r.id === '61301' ? 6 : -1) };
    expect(sortRows(rows, { key: 'stars', dir: 'desc' }, ctx)[0].id).toBe('61301');
    expect(sortRows(rows, { key: 'rarity', dir: 'asc' }, ctx)[0].relic.quality).toBe('Divine');
    expect(sortRows(rows, { key: 'rarity', dir: 'desc' }, ctx)[0].relic.quality).toBe('Rare');
    expect(sortRows(rows, { key: 'region', dir: 'desc' }, ctx)[0].region).toBe(OTHER);
    const byName = sortRows(rows, { key: 'name', dir: 'asc' }, ctx).map((r) => r.relic.name);
    expect(byName).toEqual([...byName].sort((x, y) => x.localeCompare(y)));
    expect(sortRows(rows, { key: 'element', dir: 'asc' }, ctx)[0].relic.element).toBe('Light');
    expect(sortRows(rows, { key: 'element', dir: 'desc' }, ctx)[0].relic.element).toBe('Fire');
    expect(nextSort({ key: 'stat', dir: 'asc' }, 'stat')).toEqual({ key: 'stat', dir: 'desc' });
    expect(nextSort({ key: 'stat', dir: 'asc' }, 'stars')).toEqual({ key: 'stars', dir: 'desc' });
  });

  it('pages, clamping the page', () => {
    const p = pageOf(rows, 99, 50);
    expect(p.page).toBe(p.pages);
    expect(p.to).toBe(rows.length);
    expect(pageOf([], 3, 50)).toMatchObject({ page: 1, pages: 1, from: 0, to: 0 });
    expect(pageOf(rows, 2, 50)).toMatchObject({ from: 51, to: 100 });
    expect(pageList(6, 20)).toEqual([1, null, 4, 5, 6, 7, 8, null, 20]);
    expect(pageList(1, 3)).toEqual([1, 2, 3]);
  });

  it('sums the collection per relic series and rarity, every relic counted once', () => {
    const have = new Set(['61301', '61405']);
    const sum = collectionSummary(rows, (id) => have.has(id));
    expect(sum.all).toEqual({ have: 2, total: catalog.relics.length });
    expect(sum.qualities).toEqual(['Mythic', 'Legendary', 'Epic', 'Rare']);
    const series = sum.regions.flatMap((g) => g.series);
    expect(series.reduce((n, s) => n + s.all.total, 0)).toBe(sum.shown.total);
    expect(sum.shown.total + sum.byQuality.Divine.total).toBe(catalog.relics.length);
    expect(sum.regions.at(-1).name).toBe(OTHER);
    const syl = series.find((s) => s.id === 'syl');
    expect(syl.byQuality.Mythic.have).toBe(1);
    expect(sum.byQuality.Mythic.have).toBe(2);
  });

  it('spreads the collected relics over the star levels, per rarity and overall', () => {
    const stars = { 61301: 0, 61302: 3, 61303: 6, 61405: 3 };
    const sum = collectionSummary(rows, (id) => id in stars, undefined, (id) => stars[id]);
    expect(sum.stars.all).toEqual([1, 0, 0, 2, 0, 0, 1]);
    expect(sum.stars.all.reduce((a, b) => a + b, 0)).toBe(sum.all.have);
    const q = rows.find((r) => r.id === '61301').relic.quality;
    expect(sum.stars.byQuality[q].reduce((a, b) => a + b, 0)).toBe(sum.byQuality[q].have);
  });

  it('leaves Divine out of All by region and element, where it has no column, but counts it by rarity', () => {
    const divine = rows.find((r) => r.relic.quality === 'Divine');
    const sum = collectionSummary(rows, (id) => id === divine.id);
    const series = sum.regions.flatMap((g) => g.series).find((s) => s.byQuality.Divine);
    expect(series.all.have).toBe(0);
    expect(sum.shown.have).toBe(0);
    expect(sum.elements.every((e) => e.all.have === 0)).toBe(true);
    expect(sum.all.have).toBe(1);
    const row = sum.rarities.find((r) => r.id === 'Divine');
    expect(row.all.have).toBe(1);
    expect(row.byElement[divine.relic.element].have).toBe(1);
    expect(sum.byElement[divine.relic.element].have).toBe(1);
    expect(sum.rarities.map((r) => r.id)).toEqual(['Divine', 'Mythic', 'Legendary', 'Epic', 'Rare']);
  });

  it('sums the stats collected relics give, per stat and rarity, at their stars, leaving Other out', () => {
    const stars = { 61301: 5, 61405: 0 }; // Nymph's Sword Hilt (Crit Rate) at 5★, Everburn Throne (ATK) at 0★
    const sum = statSummary(rows, catalog, L28, (id) => id in stars, (id) => stars[id]);
    expect(sum.groups.map((g) => g.key)).toEqual(['special', 'flat', 'pct']);
    const stat = (p) => sum.groups.flatMap((g) => g.stats).find((s) => s.prop === p);
    expect(stat('CritRatePercent').total).toEqual({ base: 500, extra: 500, count: 1 });
    expect(stat('CritRatePercent').byQuality.Mythic.base).toBe(500);
    expect(stat('Attack').total).toEqual({ base: 179251, extra: 0, count: 1 });
    expect(stat('Defence').total.count).toBe(0);
    expect(sum.qualities).toEqual(['Mythic', 'Legendary', 'Epic', 'Rare']); // Divine's two relics give Other stats
  });

  it('sums the collection per element too, in element order, every relic counted once', () => {
    const sum = collectionSummary(rows, (id) => id === '61301');
    expect(sum.elements.map((e) => e.id)).toEqual(['Light', 'Dark', 'Wind', 'Water', 'Fire']);
    expect(sum.elements.reduce((n, e) => n + e.all.total, 0)).toBe(sum.shown.total);
    expect(Object.values(sum.byElement).reduce((n, c) => n + c.total, 0)).toBe(catalog.relics.length);
    const el = rows.find((r) => r.id === '61301').relic.element;
    expect(sum.elements.find((e) => e.id === el).all.have).toBe(1);
  });

  it('hides relics the server has not released, unless asked; event relics are always out', () => {
    const onlySyl = (id) => id === 'syl';
    const none = () => false;
    const out = filterRows(rows, noFilters(), '', none, onlySyl);
    expect(out.every((r) => r.relic.series == null || r.relic.series === 'syl')).toBe(true);
    expect(out.some((r) => r.relic.series == null)).toBe(true);
    expect(filterRows(rows, { ...noFilters(), released: 'all' }, '', none, onlySyl)).toHaveLength(rows.length);
    expect(filterCount({ ...noFilters(), released: 'all' })).toBe(1);
    expect(cleanFilters({ released: 'all' }).released).toBe('all');
    expect(cleanFilters({}).released).toBe('released');
  });

  it('counts only the relic series the server has unlocked, and relics from none', () => {
    const sum = collectionSummary(rows, () => false, (id) => id === 'syl');
    const ids = sum.regions.flatMap((g) => g.series.map((s) => s.id));
    expect(ids).toEqual(['syl', OTHER_ID]);
    const free = rows.filter((r) => r.relic.series == null || r.relic.series === 'syl').length;
    expect(sum.all.total).toBe(free);
  });

  it('selects like Gmail: shift picks everything from the last selected to this one, the way this one goes', () => {
    const order = ['a', 'b', 'c', 'd', 'e'];
    let sel = selectRange(new Set(), order, null, 'b');
    expect([...sel]).toEqual(['b']);
    sel = selectRange(sel, order, 'b', 'e', { shift: true });
    expect([...sel].sort()).toEqual(['b', 'c', 'd', 'e']);
    // Shift on a selected one unpicks the range back to the anchor; upward works too.
    sel = selectRange(sel, order, 'e', 'c', { shift: true });
    expect([...sel]).toEqual(['b']);
    sel = selectRange(sel, order, 'b', 'a', { shift: true });
    expect([...sel].sort()).toEqual(['a', 'b']);
    // An anchor no longer shown: just the one.
    expect([...selectRange(new Set(), order, 'zz', 'd', { shift: true })]).toEqual(['d']);
  });
});
