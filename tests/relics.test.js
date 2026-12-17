import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { data, boxItem } from '../src/data/index.js';

describe('relic data (src/data/relics.json)', () => {
  it('binds no more relics or sets to a cell than it has boxes', () => {
    for (const [seriesId, rows] of Object.entries(data.relics.cells)) {
      const series = data.seriesById[seriesId];
      expect(series, `unknown series ${seriesId}`).toBeTruthy();
      for (const [row, stats] of Object.entries(rows)) {
        for (const [stat, ids] of Object.entries(stats)) {
          expect(ids.length, `${seriesId} ${row} ${stat}`).toBeLessThanOrEqual(series.counts[row]?.[stat] ?? 0);
        }
      }
    }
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
