import { describe, expect, it } from 'vitest';
import { allKeys, computeTotals, count, defaultState, nextTap, rate, rowsOf, startHiddenRegions, statBreakdown, visibleRows } from '../src/core/model.js';
import { data } from '../src/data/index.js';
import { fixtureData } from './helpers/fixture-data.js';

const fx = fixtureData();
const one = fx.seriesById.one;

describe('nextTap (a click on a box)', () => {
  it('walks a relic from off through every star, then back off', () => {
    const seq = [];
    let on = false;
    let star = 0;
    for (let i = 0; i < 8; i++) {
      const n = nextTap(true, on, star, 6);
      seq.push(n);
      on = n !== null;
      star = n ?? 0;
    }
    expect(seq).toEqual([0, 1, 2, 3, 4, 5, 6, null]);
  });
  it('toggles a set', () => {
    expect(nextTap(false, false, 0, 6)).toBe(0);
    expect(nextTap(false, true, 0, 6)).toBe(null);
  });
});

describe('rowsOf', () => {
  it('orders rows by row-types order, not by the series list', () => {
    expect(rowsOf(fx, one)).toEqual(['m', 'ms']);
  });
  it('shows the right rows for shared, split and full series', () => {
    expect(rowsOf(data, data.seriesById.vc)).toEqual(['ms', 'm3', 'ma']);
    expect(rowsOf(data, data.seriesById.syl)).toEqual(['m', 'l', 'l3', 'la', 'e3']);
    expect(rowsOf(data, data.seriesById.aur)).toEqual(['m', 'ms', 'm3', 'ma', 'l', 'l3', 'la', 'e', 'e3']);
  });
});

describe('count and rate', () => {
  it('uses defaults, edits, and clamps edits to 0–12', () => {
    const s = defaultState(fx);
    expect(count(s, one, 'm', 'aa')).toBe(2);
    expect(count(s, one, 'm', 'zz')).toBe(0);
    s.n['one-m-aa'] = 40;
    expect(count(s, one, 'm', 'aa')).toBe(12);
    s.n['one-m-aa'] = 0;
    expect(count(s, one, 'm', 'aa')).toBe(0);
  });
  it('uses default values, edits, and null for no value', () => {
    const s = defaultState(fx);
    expect(rate(fx, s, 'm', 'aa')).toBe(10);
    expect(rate(fx, s, 'm', 'bb')).toBeNull();
    expect(rate(fx, s, 'ms', 'bb')).toBe(2);
    s.v['m-aa'] = 4;
    s.v['ms-aa'] = null;
    expect(rate(fx, s, 'm', 'aa')).toBe(4);
    expect(rate(fx, s, 'ms', 'aa')).toBeNull();
  });
});

describe('computeTotals', () => {
  it('adds the value of each ticked box', () => {
    const s = defaultState(fx);
    s.on = { 'one-m-aa-0': 1, 'one-ms-aa-0': 1, 'one-m-bb-0': 1 };
    const t = computeTotals(fx, s);
    // aa: one m (2×10) + one ms (1×2) + two m (1×10) = 32 total; ticked 10 + 2 = 12
    expect(t.stats.aa).toEqual({ obtained: 12, total: 32, bonus: 0 });
    // bb has no relic value: boxes count as ticks but add 0%
    expect(t.stats.bb).toEqual({ obtained: 0, total: 0, bonus: 0 });
    expect(t.series.one).toEqual({ have: 3, total: 4 });
    expect(t.series.two).toEqual({ have: 0, total: 1 });
  });
  it('adds star bonuses separately, for ticked relics only', () => {
    const s = defaultState(fx);
    s.on = { 'one-m-aa-0': 1, 'one-m-aa-1': 1, 'one-ms-aa-0': 1 };
    // 1★ = ×1.5 on 10%, awakened = ×3 on 10%; stars on a set row and on an unticked box add nothing
    s.st = { 'one-m-aa-0': 1, 'one-m-aa-1': 2, 'one-ms-aa-0': 2, 'two-m-aa-0': 2 };
    const t = computeTotals(fx, s);
    expect(t.stats.aa.obtained).toBe(22);
    expect(t.stats.aa.bonus).toBe(5 + 20);
  });
  it('leaves out set bonuses and excluded series', () => {
    const s = { ...defaultState(fx), sb: false, x: { two: 1 } };
    const t = computeTotals(fx, s);
    expect(t.stats.aa.total).toBe(20);
    expect(t.series.one.total).toBe(3);
    expect(t.series.two.total).toBe(0);
  });
  it('totals the real data without errors', () => {
    const t = computeTotals(data, defaultState(data));
    expect(t.stats.cr.total).toBeGreaterThan(0);
    expect(allKeys(data, defaultState(data)).length).toBeGreaterThan(100);
  });
});

describe('defaultState', () => {
  it('starts from defaults.json: only the start regions\' series are switched on', () => {
    const extra = [
      { id: 'three', name: 'Three', region: 'q', rows: ['m'], counts: {} },
      { id: 'both', name: 'Both', region: ['r', 'q'], rows: ['m'], counts: {} },
    ];
    const d = fixtureData(extra, { setBonuses: false, startRegions: ['r'] });
    expect(defaultState(d)).toEqual({ on: {}, n: {}, v: {}, st: {}, x: { three: 1, both: 1 }, sb: false });
    expect(startHiddenRegions(d)).toEqual(['q', 'r+q']);
  });
  it('switches every series on when there are no start regions', () => {
    expect(defaultState(fixtureData()).x).toEqual({});
    expect(startHiddenRegions(fixtureData())).toEqual([]);
  });
  it('starts the real data with Verdantglade and Cinder Ridge', () => {
    const x = defaultState(data).x;
    const on = data.series.filter((s) => !x[s.id]).map((s) => s.id);
    expect(on).toEqual(['syl', 'vc', 'mac']);
    expect(startHiddenRegions(data)).not.toContain('verdantglade');
    expect(startHiddenRegions(data)).toContain('aqualis');
  });
});

describe('visibleRows', () => {
  it('hides empty rows unless editing', () => {
    const s = defaultState(fx);
    s.n['one-ms-aa'] = 0;
    expect(visibleRows(fx, s, one)).toEqual(['m']);
    expect(visibleRows(fx, s, one, { editMode: true })).toEqual(['m', 'ms']);
  });
  it('hides set bonus rows while set bonuses are off, even when editing', () => {
    const s = { ...defaultState(fx), sb: false };
    expect(visibleRows(fx, s, one)).toEqual(['m']);
    expect(visibleRows(fx, s, one, { editMode: true })).toEqual(['m']);
  });
});

describe('statBreakdown', () => {
  it('lists the boxes of one stat by row, with figures that match computeTotals', () => {
    const s = defaultState(fx);
    s.on = { 'one-m-aa-1': 1, 'two-m-aa-0': 1, 'one-ms-aa-0': 1 };
    s.st = { 'two-m-aa-0': 1 };
    const rows = statBreakdown(fx, s, 'aa');
    expect(rows.map((r) => r.row)).toEqual(['m', 'ms']);
    expect(rows[0].boxes.map((b) => b.key)).toEqual(['one-m-aa-0', 'one-m-aa-1', 'two-m-aa-0']);
    expect(rows[0]).toMatchObject({ have: 2, obtained: 20, total: 30, bonus: 5 });
    expect(rows[1]).toMatchObject({ have: 1, obtained: 2, total: 2, bonus: 0 });
    const t = computeTotals(fx, s).stats.aa;
    const sum = (f) => rows.reduce((n, r) => n + r[f], 0);
    expect({ obtained: sum('obtained'), total: sum('total'), bonus: sum('bonus') }).toEqual(t);
  });
  it('leaves out set bonuses when off, excluded series, and rows with no boxes', () => {
    const rows = statBreakdown(fx, { ...defaultState(fx), sb: false, x: { two: 1 } }, 'aa');
    expect(rows.map((r) => [r.row, r.boxes.length])).toEqual([['m', 2]]);
    expect(statBreakdown(fx, defaultState(fx), 'zz')).toEqual([]);
  });
  it('matches computeTotals for every stat in the real data', () => {
    const s = defaultState(data);
    const t = computeTotals(data, s);
    for (const { key } of data.stats) {
      const total = statBreakdown(data, s, key).reduce((n, r) => n + r.total, 0);
      expect(total).toBeCloseTo(t.stats[key].total, 6);
    }
  });
});
