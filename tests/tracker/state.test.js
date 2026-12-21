import { describe, expect, it } from 'vitest';
import { deserialize, serialize } from '../../src/core/state.js';
import { defaultState } from '../../src/core/model.js';
import { data } from '../../src/data/index.js';

describe('serialize / deserialize', () => {
  it('round-trips', () => {
    const s = { on: { 'syl-m-cr-0': 1 }, n: { 'syl-m-cr': 2 }, v: { 'l-cd': 4, 'la-db': null }, st: { 'syl-m-cr-0': 6 }, x: { abs: 1 }, sb: false };
    expect(deserialize(data, JSON.parse(JSON.stringify(serialize(s))))).toEqual(s);
  });
  it('drops anything it does not recognise', () => {
    const bad = { on: 'nope', n: { 'syl-zz-cr': 1, 'syl-m-cr': '3', '<b>': 1 }, v: [1], st: { 'syl-m-cr-0': 9 }, x: ['ghost', 'syl', 'uki'], sb: 0 };
    // syl is a start series: always on, so it can't be switched off
    expect(deserialize(data, bad)).toEqual({ ...defaultState(data), x: { uki: 1 } });
  });
  it('keeps stars only for ticked relic boxes, between 1 and awakened', () => {
    const d = { on: ['syl-m-cr-0', 'syl-l3-cs-0'], st: { 'syl-m-cr-0': 3, 'syl-l3-cs-0': 2, 'syl-l-db-0': 2, 'syl-m-cs-0': 7 } };
    expect(deserialize(data, d).st).toEqual({ 'syl-m-cr-0': 3 });
  });
  it('falls back to the defaults', () => {
    expect(deserialize(data, null)).toEqual(defaultState(data));
    expect(deserialize(data, {})).toEqual(defaultState(data));
  });
});
