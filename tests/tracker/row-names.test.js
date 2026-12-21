import { describe, expect, it } from 'vitest';
import { rowLabel } from '../../src/components/relic-stats/row-names.js';
import { data } from '../../src/data/index.js';

describe('row names', () => {
  const names = (rows) => rows.map((_, i) => rowLabel(data, rows, i));
  it('name the rarity of a set row only when it opens its rarity, so it’s never told by colour alone', () => {
    expect(names(['m', 'ms', 'l', 'l3', 'e', 'e3'])).toEqual(['Mythic', 'Complete set', 'Legendary', '3-star', 'Epic', '3-star']);
    expect(names(['m', 'l3', 'la', 'rs', 'r3'])).toEqual(['Mythic', 'Legendary 3-star', 'Awakened', 'Rare complete set', '3-star']);
    expect(names(['ms', 'm3'])).toEqual(['Mythic complete set', '3-star']);
  });
});
