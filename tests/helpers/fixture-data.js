import { buildData } from '../../src/data/index.js';

/** A tiny data set with numbers that are easy to check by hand. */
export const fixtureData = (extraSeries = [], defaults = {}) =>
  buildData({
    stats: [{ key: 'aa', label: 'Alpha' }, { key: 'bb', label: 'Beta' }],
    rowTypes: [
      { key: 'm', label: 'Mythic', fullName: 'Mythic', kind: 'relic', tone: 'm1' },
      { key: 'ms', label: 'Complete set', fullName: 'Mythic complete set', kind: 'set', tone: 'm2' },
    ],
    defaults: {
      setBonuses: true,
      excludedSeries: [],
      missingOnly: false,
      editMode: false,
      statValues: { relic: { m: { aa: 10, bb: null } }, set: { ms: 2 } },
      ...defaults,
    },
    series: [
      { id: 'one', name: 'One', region: 'r', color: '#000', rows: ['ms', 'm'], counts: { m: { aa: 2, bb: 1 }, ms: { aa: 1 } } },
      { id: 'two', name: 'Two', region: 'r', color: '#000', rows: ['m'], counts: { m: { aa: 1 } } },
      ...extraSeries,
    ],
  });
