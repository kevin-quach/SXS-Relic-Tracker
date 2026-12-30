import { describe, expect, it } from 'vitest';
import catalog from '../../src/data/catalog.json';
import { data } from '../../src/data/index.js';
import { conditionText, formatValue, maxHits, relicValue } from '../../src/core/stars/value.js';
import {
  OTHER,
  buildRows,
  filterCount,
  filterRows,
  matches,
  nextSort,
  noFilters,
  pageList,
  pageOf,
  sortRows,
} from '../../src/core/stars/table.js';

const relic = (id) => catalog.relics.find((r) => r.id === id);
const L28 = { level: 28, season: null, seasonLevel: 0 };

describe('relic values (core/stars/value.js), as the wiki works them out', () => {
  it('a special stat relic: 5% at 0★, ×2 at 5★, ×4 awakened', () => {
    const r = relic('61301'); // Nymph's Sword Hilt, Mythic Crit Rate
    expect(relicValue(catalog, r, { ...L28, star: 0 })).toMatchObject({ base: 500, total: 500 });
    expect(formatValue(catalog, r.prop, relicValue(catalog, r, { ...L28, star: 5 }).total)).toBe('10%');
    expect(formatValue(catalog, r.prop, relicValue(catalog, r, { ...L28, star: 6 }).total)).toBe('20%');
  });

  it('a flat stat relic, raised by the season bonus at its season level', () => {
    const r = relic('61405'); // Everburn Throne, Mythic ATK
    expect(relicValue(catalog, r, { ...L28, star: 0 }).base).toBe(179251);
    expect(relicValue(catalog, r, { level: 28, season: 1306, seasonLevel: 18, star: 0 }).base).toBe(1884483);
    // No season picked: the season level doesn't count.
    expect(relicValue(catalog, r, { level: 28, season: null, seasonLevel: 18 }).base).toBe(179251);
    expect(formatValue(catalog, r.prop, 179251)).toBe('179,251');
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

describe('the star table (core/stars/table.js)', () => {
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

  it('filters by rarity, stat, status and type', () => {
    const f = { ...noFilters(), qualities: ['Rare'] };
    expect(filterRows(rows, f, '', none).every((r) => r.relic.quality === 'Rare')).toBe(true);
    const crit = filterRows(rows, { ...noFilters(), stat: 'CritRatePercent', type: 'plain' }, '', none);
    expect(crit.length).toBeGreaterThan(0);
    expect(crit.every((r) => r.relic.prop === 'CritRatePercent' && !r.relic.task)).toBe(true);
    expect(filterRows(rows, { ...noFilters(), status: 'collected' }, '', none)).toHaveLength(0);
    expect(filterRows(rows, { ...noFilters(), type: 'conditional' }, '', none).every((r) => r.relic.task)).toBe(true);
    expect(filterCount({ ...noFilters(), qualities: ['Rare', 'Epic'], status: 'missing' })).toBe(3);
  });

  it('sorts both ways, ties by relic series, rarity, id', () => {
    const ctx = { value: () => 0, stars: (r) => (r.id === '61301' ? 6 : -1) };
    expect(sortRows(rows, { key: 'stars', dir: 'desc' }, ctx)[0].id).toBe('61301');
    expect(sortRows(rows, { key: 'icon', dir: 'asc' }, ctx)[0].relic.quality).toBe('Divine');
    expect(sortRows(rows, { key: 'icon', dir: 'desc' }, ctx)[0].relic.quality).toBe('Rare');
    expect(sortRows(rows, { key: 'region', dir: 'desc' }, ctx)[0].region).toBe(OTHER);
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
});
