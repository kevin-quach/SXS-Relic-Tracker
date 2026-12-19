/**
 * A row's name, shared by the card rows (SeriesRow) and the table (SeriesTable): the row's label in its rarity's
 * colour, on a neutral strip.
 */
import { QUALITY_COLORS } from '../../data/index.js';

/** The rarity colour for a row's name, mixed a little toward the text colour so gold and orange stay readable. */
export const nameColor = (quality) => {
  const q = QUALITY_COLORS[quality];
  return q ? { color: `color-mix(in oklab, ${q.color} 72%, var(--color-ink))` } : undefined;
};

/**
 * Whether row i of a relic series' shown rows opens its rarity: a set row whose rarity's relic row isn't shown
 * (e.g. no epic relic has a tracked stat, but the epic 3-star set does). It then shows its full name ("Epic
 * 3-star"), or it would read as one more set row of the rarity above.
 */
export const opensRarity = (rows, i, rowType) => {
  const type = rowType[rows[i]];
  return type.kind === 'set' && (i === 0 || rowType[rows[i - 1]].quality !== type.quality);
};

/** The name a row shows: its full name when it opens its rarity, else its short label. */
export const rowName = (rowType, opens) => (opens ? rowType.fullName : rowType.label);
