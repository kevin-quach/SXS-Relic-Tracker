/**
 * A row's name, shared by the card rows (SeriesRow) and the table (SeriesTable): the row's short label ("Mythic",
 * "Complete set", "3-star") in its rarity's colour, on a neutral strip. The colour says the rarity, so set rows
 * don't repeat it in words.
 */
import { QUALITY_COLORS } from '../../data/index.js';

/** The rarity colour for a row's name, mixed a little toward the text colour so gold and orange stay readable. */
export const nameColor = (quality) => {
  const q = QUALITY_COLORS[quality];
  return q ? { color: `color-mix(in oklab, ${q.color} 72%, var(--color-ink))` } : undefined;
};
