import { describe, expect, it } from 'vitest';
import { allKeys, boxShown, seriesProgress, collect, collectedHidden, isUnlocked, computeTotals, count, defaultState, nextTap, prevTap, progressLine, rate, regionSeason, regionStatus, rowsOf, serverProgress, setTiers, setBonusKeys, setOfRelic, relicKey, relicRaise, syncSets, followsRelics, setOfBox, setServerProgress, startHiddenRegions, statBreakdown, visibleRows } from '../../src/core/model.js';
import { data } from '../../src/data/index.js';
import { fixtureData } from '../helpers/fixture-data.js';

const fx = fixtureData();
const one = fx.seriesById.one;

describe('nextTap (a click on a box)', () => {
  it('walks a relic from off through every star and stops at awakened', () => {
    const seq = [];
    let on = false;
    let star = 0;
    for (let i = 0; i < 9; i++) {
      const n = nextTap(true, on, star, 6);
      seq.push(n);
      on = true;
      star = n;
    }
    expect(seq).toEqual([0, 1, 2, 3, 4, 5, 6, 6, 6]);
  });
  it('toggles a set', () => {
    expect(nextTap(false, false, 0, 6)).toBe(0);
    expect(nextTap(false, true, 0, 6)).toBe(null);
  });
});

describe('prevTap (a right-click on a ticked box)', () => {
  it('steps a relic down one star, then unticks it from 0★', () => {
    expect(prevTap(6)).toBe(5);
    expect(prevTap(1)).toBe(0);
    expect(prevTap(0)).toBe(null);
  });
});

describe('rowsOf', () => {
  it('orders rows by row-types order, not by the series list', () => {
    expect(rowsOf(fx, one)).toEqual(['m', 'ms']);
  });
  it('shows the right rows for shared, split and full series', () => {
    expect(rowsOf(data, data.seriesById.vc)).toEqual(['ms', 'm3', 'ma']);
    expect(rowsOf(data, data.seriesById.syl)).toEqual(['m', 'l', 'ls', 'l3', 'la', 'e', 'es', 'e3', 'ea', 'rs', 'r3', 'ra']);
    expect(rowsOf(data, data.seriesById.aur)).toEqual(['m', 'ms', 'm3', 'ma', 'l', 'ls', 'l3', 'la', 'e', 'es', 'e3', 'ea', 'rs', 'r3', 'ra']);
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
    expect(seriesProgress(fx, s, one)).toEqual({ have: 3, total: 4 });
    expect(seriesProgress(fx, s, fx.seriesById.two)).toEqual({ have: 0, total: 1 });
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
    expect(seriesProgress(fx, s, one).total).toBe(3);
    expect(seriesProgress(fx, s, fx.seriesById.two).total).toBe(0);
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

describe('server progress', () => {
  // r is the start region (one, two); then a (three, four) and b (five); shared ra (r + a) and ab (a + b).
  const extra = [
    { id: 'three', name: 'Three', region: 'a', rows: ['m'], counts: {} },
    { id: 'four', name: 'Four', region: 'a', rows: ['m'], counts: {} },
    { id: 'five', name: 'Five', region: 'b', rows: ['m'], counts: {} },
    { id: 'ra', name: 'RA', region: ['r', 'a'], rows: ['m'], counts: {} },
    { id: 'ab', name: 'AB', region: ['a', 'b'], rows: ['m'], counts: {} },
  ];
  const d = fixtureData(extra, { startRegions: ['r'] });
  d.regions = [{ id: 'r' }, { id: 'a' }, { id: 'b' }];
  d.regionById = Object.fromEntries(d.regions.map((r) => [r.id, r]));
  const at = (p) => {
    const s = defaultState(d);
    setServerProgress(d, s, p);
    return s;
  };

  it('unlocks in one line after the start: regions in map order, their relic series in order', () => {
    expect(progressLine(d).map((s) => s.id)).toEqual(['three', 'four', 'five']);
  });
  it('a new server is at the start', () => {
    expect(serverProgress(d, defaultState(d))).toBe(0);
    expect(defaultState(d).x).toEqual(at(0).x);
  });
  it('a point unlocks everything before it and locks everything after', () => {
    expect(at(1).x).toEqual({ four: 1, five: 1, ab: 1 }); // a reached: ra on; b not: ab off
    expect(at(2).x).toEqual({ five: 1, ab: 1 });
    expect(at(3).x).toEqual({});
    const s = at(3);
    setServerProgress(d, s, 1);
    expect(s.x).toEqual(at(1).x);
    expect(serverProgress(d, s)).toBe(1);
  });
  it('is Custom (null) when switched by hand off the line', () => {
    const s = at(2);
    delete s.x.five; // five on, but ab still off
    expect(serverProgress(d, s)).toBeNull();
    const t = at(2);
    t.x.one = 1; // a start relic series switched off
    expect(serverProgress(d, t)).toBeNull();
  });
  it('knows which banners are unlocked: all of their regions reached', () => {
    expect(['r', 'a', 'b', 'r+a', 'a+b'].map((k) => isUnlocked(d, at(0), k))).toEqual([true, false, false, false, false]);
    expect(['r', 'a', 'b', 'r+a', 'a+b'].map((k) => isUnlocked(d, at(1), k))).toEqual([true, true, false, true, false]);
  });
  it('numbers seasons from map order after the start regions', () => {
    expect(['r', 'a', 'b'].map((r) => regionSeason(d, r))).toEqual([null, 1, 2]);
  });
  it('lists a region’s own relic series on and off', () => {
    expect(regionStatus(d, at(1), 'a')).toEqual({ start: false, season: 1, flags: [true, false], on: 1, total: 2 });
    expect(regionStatus(d, at(0), 'r')).toMatchObject({ start: true, on: 2, total: 2 });
  });

  it('collecting unlocks everything up to it, and shared relic series newly reached', () => {
    const s = at(0);
    collect(d, s, 'five-m-aa-0');
    expect(s.on).toEqual({ 'five-m-aa-0': 1 });
    expect(s.x).toEqual({});
  });
  it('collecting in a shared relic series unlocks up to the first of each of its regions', () => {
    const s = at(0);
    collect(d, s, 'ra-m-aa-0');
    expect(s.x).toEqual({ four: 1, five: 1, ab: 1 });
  });
  it('collecting never switches anything off, nor back on what was switched off by hand before', () => {
    const s = at(2);
    s.x.ra = 1; // switched off by hand
    collect(d, s, 'five-m-aa-0');
    expect(s.x).toEqual({ ra: 1 }); // ab on: b newly reached
    const t = at(1);
    collect(d, t, 'three-m-aa-0'); // already unlocked: nothing to switch
    expect(t.x).toEqual(at(1).x);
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

describe('hide collected', () => {
  const s = { ...defaultState(fx), on: { 'one-m-aa-0': 1, 'one-m-aa-1': 1, 'one-m-bb-0': 1 } };
  const one = fx.series[0];
  it('hides collected boxes, but not those kept (collected since it was switched on)', () => {
    expect(collectedHidden(s, 'one-m-aa-0')).toBe(true);
    expect(collectedHidden(s, 'one-m-aa-0', new Set(['one-m-aa-0']))).toBe(false);
    expect(collectedHidden(s, 'one-ms-aa-0')).toBe(false);
  });
  it('drops rows with nothing left to collect, but not in edit mode', () => {
    expect(visibleRows(fx, s, one, { hideCollected: true })).toEqual(['ms']);
    expect(visibleRows(fx, s, one, { hideCollected: true, kept: new Set(['one-m-bb-0']) })).toEqual(['m', 'ms']);
    expect(visibleRows(fx, s, one, { hideCollected: true, editMode: true })).toEqual(['m', 'ms']);
  });
});

describe('rarity filter', () => {
  const rowTypes = [
    { key: 'm', label: 'Mythic', fullName: 'Mythic', kind: 'relic', quality: 'Mythic' },
    { key: 'l', label: 'Legendary', fullName: 'Legendary', kind: 'relic', quality: 'Legendary' },
    { key: 'ms', label: 'Complete set', fullName: 'Mythic complete set', kind: 'set', quality: 'Mythic' },
  ];
  const d = { ...fx, rowTypes, rowType: Object.fromEntries(rowTypes.map((r) => [r.key, r])) };
  const series = { id: 'q', rows: ['m', 'l', 'ms'], counts: { m: { aa: 1 }, l: { aa: 1 }, ms: { aa: 1 } } };
  const s = defaultState(d);
  it('shows every row with nothing picked', () => {
    expect(visibleRows(d, s, series, { qualities: [] })).toEqual(['m', 'l', 'ms']);
  });
  it('shows only rows (relic and set) of the picked rarities, but every row in edit mode', () => {
    expect(visibleRows(d, s, series, { qualities: ['Mythic'] })).toEqual(['m', 'ms']);
    expect(visibleRows(d, s, series, { qualities: ['Legendary', 'Epic'] })).toEqual(['l']);
    expect(visibleRows(d, s, series, { qualities: ['Epic'] })).toEqual([]);
    expect(visibleRows(d, s, series, { qualities: ['Epic'], editMode: true })).toEqual(['m', 'l', 'ms']);
  });
});

describe('stat filter', () => {
  const rowTypes = [
    { key: 'm', label: 'Mythic', fullName: 'Mythic', kind: 'relic', quality: 'Mythic' },
    { key: 'l', label: 'Legendary', fullName: 'Legendary', kind: 'relic', quality: 'Legendary' },
  ];
  const d = { ...fx, rowTypes, rowType: Object.fromEntries(rowTypes.map((r) => [r.key, r])) };
  // m has boxes for aa only; l for bb only.
  const series = { id: 'q', rows: ['m', 'l'], counts: { m: { aa: 1 }, l: { bb: 2 } } };
  const s = defaultState(d);
  it('shows only rows with boxes in the picked stats, every row with none picked or in edit mode', () => {
    expect(visibleRows(d, s, series, { stats: [] })).toEqual(['m', 'l']);
    expect(visibleRows(d, s, series, { stats: ['aa'] })).toEqual(['m']);
    expect(visibleRows(d, s, series, { stats: ['bb'] })).toEqual(['l']);
    expect(visibleRows(d, s, series, { stats: ['bb'], editMode: true })).toEqual(['m', 'l']);
  });
  it("counts a relic series' progress over the picked stats and rarities only", () => {
    const t = { ...s, on: { 'q-m-aa-0': 1 } };
    expect(seriesProgress(d, t, series)).toEqual({ have: 1, total: 3 });
    expect(seriesProgress(d, t, series, { stats: ['aa'] })).toEqual({ have: 1, total: 1 });
    expect(seriesProgress(d, t, series, { qualities: ['Legendary'] })).toEqual({ have: 0, total: 2 });
  });
});

describe('element filter', () => {
  // Series "one": m/aa has a Fire relic and a Water relic, m/bb a Water relic; its set (ms/aa) is all Fire.
  const fe = {
    ...fx,
    relics: {
      ...fx.relics,
      relics: { r1: { element: 'Fire' }, r2: { element: 'Water' }, r3: { element: 'Water' }, r4: { element: 'Fire' } },
      sets: { s1: { relics: ['r1', 'r4'] } },
      cells: { one: { m: { aa: ['r1', 'r2'], bb: ['r3'] }, ms: { aa: ['s1'] } } },
    },
  };
  it('shows every box with nothing picked', () => {
    expect(boxShown(fe, 'one', 'm', 'aa', 1, [])).toBe(true);
  });
  it('shows a relic box when its element is picked, a set box by its relics', () => {
    expect(boxShown(fe, 'one', 'm', 'aa', 0, ['Fire'])).toBe(true);
    expect(boxShown(fe, 'one', 'm', 'aa', 1, ['Fire'])).toBe(false);
    expect(boxShown(fe, 'one', 'ms', 'aa', 0, ['Fire'])).toBe(true);
    expect(boxShown(fe, 'one', 'ms', 'aa', 0, ['Water', 'Wind'])).toBe(false);
  });
  it('hides a box with no relic behind it while filtering', () => {
    expect(boxShown(fe, 'two', 'm', 'aa', 0, ['Fire'])).toBe(false);
  });
  it('drops rows with nothing left to show, but not in edit mode', () => {
    const s = defaultState(fe);
    expect(visibleRows(fe, s, one, { elements: ['Water'] })).toEqual(['m']);
    expect(visibleRows(fe, s, one, { elements: ['Fire'] })).toEqual(['m', 'ms']);
    expect(visibleRows(fe, s, one, { elements: ['Wind'] })).toEqual([]);
    expect(visibleRows(fe, s, one, { elements: ['Wind'], editMode: true })).toEqual(['m', 'ms']);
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

describe('setTiers (a set bonus brings its set’s other bonuses)', () => {
  it('finds the same set in the other tiers of its rarity, wherever its stat puts it', () => {
    // Sylvan Relics' legendary set 60102: complete set gives ATK%, 3-star Crit RES, awakened DMG RES.
    expect(setTiers(data, 'syl-l3-cs-1')).toEqual({ below: ['syl-ls-ap-1'], above: ['syl-la-dr-1'] });
    expect(setTiers(data, 'syl-ls-ap-1')).toEqual({ below: [], above: ['syl-l3-cs-1', 'syl-la-dr-1'] });
    expect(setTiers(data, 'syl-la-dr-1')).toEqual({ below: ['syl-ls-ap-1', 'syl-l3-cs-1'], above: [] });
  });
  it('is empty for a relic box', () => {
    expect(setTiers(data, 'syl-m-cr-0')).toEqual({ below: [], above: [] });
  });
  it('every set bonus box finds one box in each other tier its relic series has', () => {
    for (const s of data.series) {
      for (const r of rowsOf(data, s).filter((r) => data.rowType[r].kind === 'set')) {
        const tiers = rowsOf(data, s).filter((t) => t !== r && data.rowType[t].kind === 'set' && data.rowType[t].quality === data.rowType[r].quality);
        for (const [stat, ids] of Object.entries(data.relics.cells[s.id][r] ?? {})) {
          ids.forEach((_, j) => {
            const { below, above } = setTiers(data, `${s.id}-${r}-${stat}-${j}`);
            expect(below.length + above.length).toBe(tiers.length);
          });
        }
      }
    }
  });
});

describe('a set’s relics and bonuses', () => {
  it('relicKey: each relic box’s relic leads back to it; a relic with no box has none', () => {
    for (const [seriesId, rows] of Object.entries(data.relics.cells))
      for (const [rowKey, stats] of Object.entries(rows))
        if (data.rowType[rowKey].kind === 'relic')
          for (const [statKey, ids] of Object.entries(stats)) ids.forEach((id, j) => expect(relicKey(data, id)).toBe(`${seriesId}-${rowKey}-${statKey}-${j}`));
    expect(relicKey(data, '61001')).toBe(null); // Prime Dynamo: "For every Boots ×2 dismantled …", not tracked yet
    expect(relicKey(data, 'nope')).toBe(null);
  });
  it('setOfRelic and setBonusKeys: a relic’s set, and its bonuses in order', () => {
    expect(setOfRelic(data, data.relics.sets['60102'].relics[0])).toBe('60102');
    expect(setBonusKeys(data, '60102')).toEqual([
      { key: 'syl-ls-ap-1', label: 'Complete set', rowKey: 'ls' },
      { key: 'syl-l3-cs-1', label: '3-star', rowKey: 'l3' },
      { key: 'syl-la-dr-1', label: 'Awakened', rowKey: 'la' },
    ]);
    expect(setBonusKeys(data, 'nope')).toEqual([]);
  });
  it('relicRaise: what a set bonus needs of its relics, only those with a box', () => {
    // Elysian Radiance (shared mythic sets): Horn of Abundance and Pinnacle Radiance have boxes; the other two don’t.
    const [ms, m3, ma] = setBonusKeys(data, Object.keys(data.relics.sets).find((id) => data.relics.sets[id].name === 'Elysian Radiance')).map((t) => t.key);
    const horn = relicKey(data, Object.keys(data.relics.relics).find((id) => data.relics.relics[id].name === 'Horn of Abundance'));
    const s = defaultState(data);
    expect(relicRaise(data, s, ms).map((r) => [r.star, r.was])).toEqual([[0, null], [0, null]]);
    s.on[horn] = 1;
    s.st[horn] = 4;
    expect(relicRaise(data, s, ms).length).toBe(1); // Horn is collected
    expect(relicRaise(data, s, m3).map((r) => [r.key === horn, r.star])).toEqual([[false, 3]]); // Horn is 4★ already
    expect(relicRaise(data, s, ma).map((r) => [r.key === horn, r.star, r.was])).toEqual([[true, 6, 4], [false, 6, null]]);
    expect(relicRaise(data, s, 'syl-m-cr-0')).toEqual([]); // a relic box
  });
});

describe('syncSets (sets that follow their relics)', () => {
  // A set whose four relics all have boxes.
  const setId = Object.keys(data.relics.sets).find((id) => followsRelics(data, id));
  const relics = data.relics.sets[setId].relics.map((r) => relicKey(data, r));
  const [ms, m3, ma] = setBonusKeys(data, setId).map((t) => t.key);
  const er = Object.keys(data.relics.sets).find((id) => data.relics.sets[id].name === 'Elysian Radiance');
  it('followsRelics: only when all four relics have a box; setOfBox finds a bonus box’s set', () => {
    expect(followsRelics(data, er)).toBe(false); // two of its relics aren’t tracked yet
    expect(setOfBox(data, ms)).toBe(setId);
    expect(setOfBox(data, relics[0])).toBe(null);
    const n = Object.keys(data.relics.sets).filter((id) => followsRelics(data, id)).length;
    expect(n).toBeGreaterThan(0);
  });
  it('nothing until all four are collected', () => {
    const s = defaultState(data);
    relics.slice(0, 3).forEach((k) => (s.on[k] = 1));
    expect(syncSets(data, s, relics)).toEqual({ on: [], off: [] });
  });
  it('collects complete set, then 3-star, then awakened, as the least of its relics allows', () => {
    const s = defaultState(data);
    relics.forEach((k) => (s.on[k] = 1));
    expect(syncSets(data, s, [relics[0]])).toEqual({ on: [ms], off: [] });
    relics.forEach((k) => (s.st[k] = 3));
    expect(syncSets(data, s, [relics[0]]).on).toEqual([ms, m3]);
    s.on[ms] = s.on[m3] = 1;
    relics.forEach((k) => (s.st[k] = 6));
    expect(syncSets(data, s, [relics[3]])).toEqual({ on: [ma], off: [] });
  });
  it('takes them back as the relics fall short, a bonus set by hand too', () => {
    const s = defaultState(data);
    relics.forEach((k) => ((s.on[k] = 1), (s.st[k] = 6)));
    s.on[ms] = s.on[m3] = s.on[ma] = 1;
    s.st[relics[2]] = 2;
    expect(syncSets(data, s, [relics[2]])).toEqual({ on: [], off: [m3, ma] });
    delete s.on[relics[2]];
    expect(syncSets(data, s, [relics[2]]).off).toEqual([ms, m3, ma]);
  });
  it('leaves sets set by hand alone, and checks every set with no relic given', () => {
    const s = defaultState(data);
    const ks = data.relics.sets[er].relics.map((r) => relicKey(data, r)).filter(Boolean);
    ks.forEach((k) => ((s.on[k] = 1), (s.st[k] = 6)));
    expect(syncSets(data, s, ks)).toEqual({ on: [], off: [] });
    s.on[ms] = 1; // collected with none of its relics
    expect(syncSets(data, s).off).toContain(ms);
  });
});
