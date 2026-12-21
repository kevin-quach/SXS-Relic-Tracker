import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { data, boxItem, ELEMENTS } from '../../src/data/index.js';
import banners from '../../src/data/banners.json';

describe('relic data (src/data/relics.json)', () => {
  // The wiki is the source of truth: `npm run import:relics` keeps these in step. If one fails,
  // series.json or defaults.json was edited by hand; re-run the import.
  it('has exactly one relic or set per box, as the wiki does', () => {
    for (const s of data.series) {
      const cells = data.relics.cells[s.id] ?? {};
      const fromWiki = Object.fromEntries(
        Object.entries(cells).map(([row, stats]) => [row, Object.fromEntries(Object.entries(stats).map(([k, ids]) => [k, ids.length]))]),
      );
      expect(s.counts, `${s.name} counts`).toEqual(fromWiki);
      expect(s.rows, `${s.name} rows`).toEqual(Object.keys(fromWiki));
    }
    for (const id of Object.keys(data.relics.cells)) expect(data.seriesById[id], `unknown series ${id}`).toBeTruthy();
  });

  it('uses the wiki values as the default %', () => {
    expect(data.values).toEqual(data.relics.values);
  });

  it('has a star multiplier for every level, rising, with 1 at no stars', () => {
    expect(data.stars[0]).toBe(1);
    expect(data.stars.length).toBeGreaterThan(1);
    data.stars.slice(1).forEach((m, i) => expect(m).toBeGreaterThan(data.stars[i]));
  });

  it('gives every relic one of the known elements, each with an icon', () => {
    for (const r of Object.values(data.relics.relics)) expect(ELEMENTS).toContain(r.element);
    for (const e of ELEMENTS) expect(existsSync(`public/icons/${e.toLowerCase()}.svg`)).toBe(true);
  });

  it('puts every series in a known region', () => {
    for (const s of data.series) for (const r of [].concat(s.region)) expect(data.regionById[r], `${s.id} region ${r}`).toBeTruthy();
  });

  it('has banner pictures only for known regions, and their files exist', () => {
    for (const b of banners) {
      for (const r of b.regions) expect(data.regionById[r], `banners.json region ${r}`).toBeTruthy();
      expect(existsSync(`public/backgrounds/${b.background}`), b.background).toBe(true);
    }
    for (const r of data.regions.filter((r) => r.background))
      expect(existsSync(`public/backgrounds/${r.background}`), r.background).toBe(true);
  });

  it('has details and an icon for everything it binds', () => {
    for (const [seriesId, rows] of Object.entries(data.relics.cells)) {
      for (const [row, stats] of Object.entries(rows)) {
        for (const [stat, ids] of Object.entries(stats)) {
          ids.forEach((id, j) => {
            const item = boxItem(data, seriesId, row, stat, j);
            expect(item, `${seriesId} ${row} ${stat} ${j}`).toBeTruthy();
            const icons = item.kind === 'set' ? item.set.relics : [id];
            for (const r of icons) expect(existsSync(`public/relics/${r}.webp`), `icon ${r}`).toBe(true);
          });
        }
      }
    }
  });

  it('leaves boxes past the bound relics empty', () => {
    expect(boxItem(data, 'syl', 'm', 'cr', 99)).toBeNull();
    expect(boxItem(data, 'nope', 'm', 'cr', 0)).toBeNull();
  });
});
