import { describe, expect, it } from 'vitest';
import { decode, encode } from '../../src/core/codec.js';
import { defaultState } from '../../src/core/model.js';
import { data } from '../../src/data/index.js';
import { fixtureData } from '../helpers/fixture-data.js';

const sample = () => ({
  ...defaultState(data),
  on: { 'syl-m-cr-0': 1, 'syl-m-cr-2': 1, 'eth-l3-bl-1': 1, 'h3-la-dr-1': 1 },
  n: { 'syl-m-cr': 3, 'uki-l-db': 2 },
  v: { 'm-hb': 1.5, 'ms-cr': null },
  st: { 'syl-m-cr-2': 3, 'eth-l3-bl-1': 2 },
  x: { ac: 1 },
  sb: false,
});

describe('export codes', () => {
  // Stars are kept for ticked relic boxes only, so the set-row star in sample() is dropped.
  const loaded = () => ({ ...sample(), st: { 'syl-m-cr-2': 3 } });
  it('round-trip', () => {
    const code = encode(data, sample());
    expect(code.startsWith('RELIC.')).toBe(true);
    expect(decode(code, data)).toEqual({ state: loaded(), skipped: [] });
  });
  it('ignore whitespace from copy and paste', () => {
    const code = encode(data, sample());
    expect(decode(`  ${code.slice(0, 20)}\n${code.slice(20)} `, data).state).toEqual(loaded());
  });
  it('never switch off a start series (always unlocked)', () => {
    const code = encode(data, { ...sample(), x: { syl: 1, vc: 1, ac: 1 } });
    expect(decode(code, data).state.x).toEqual({ ac: 1 });
  });
  it('still load after a series is added', () => {
    const s = { ...defaultState(fixtureData()), on: { 'one-m-aa-1': 1, 'two-m-aa-0': 1 } };
    const code = encode(fixtureData(), s);
    const newer = fixtureData([{ id: 'new', name: 'New', region: 'r', rows: ['m'], counts: { m: { bb: 3 } } }]);
    expect(decode(code, newer)).toEqual({ state: s, skipped: [] });
  });
  it('skip only a series whose boxes changed', () => {
    const s = { ...defaultState(fixtureData()), on: { 'one-m-aa-1': 1, 'two-m-aa-0': 1 } };
    const code = encode(fixtureData(), s);
    const changed = fixtureData();
    changed.seriesById.one.counts.m.aa = 5;
    const res = decode(code, changed);
    expect(res.skipped).toEqual(['One']);
    expect(res.state.on).toEqual({ 'two-m-aa-0': 1 });
  });
  it('reject junk and tampered codes', () => {
    expect(decode('', data)).toBeNull();
    expect(decode('hello', data)).toBeNull();
    expect(decode('RELIC.abc.def', data)).toBeNull();
    expect(decode(encode(data, sample()).replace('RELIC.', 'RELIC.x'), data)).toBeNull();
  });
  it('carries stars of relics with no box (the Collection Tracker), dropping a relic that has one', () => {
    const state = { ...sample(), r: { 61405: 6, 61001: 0 } };
    expect(decode(encode(data, state), data).state.r).toEqual({ 61405: 6, 61001: 0 });
    // 61301 has a box (syl-m-cr-0): its stars live there.
    expect(decode(encode(data, { ...sample(), r: { 61301: 2 } }), data).state.r).toEqual({});
  });
});
