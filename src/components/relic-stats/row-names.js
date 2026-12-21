/**
 * A row's name, shared by the card rows (SeriesRow) and the table (SeriesTable): the row's short label ("Mythic",
 * "Complete set", "3-star") in its rarity's colour, on a neutral strip, in caps everywhere. The colour says the rarity, so set rows
 * under their rarity's relic row don't repeat it in words; a set row that opens its rarity (Rare has no relic row, and
 * some relic series have no Epic one) names it ("Rare complete set"), so it's never told by colour alone (WCAG 1.4.1).
 */
import { QUALITY_COLORS } from '../../data/index.js';

/** The name of row i of a relic series' rows (row-type keys, as shown): its label, or its full name when it's a set
 * row opening its rarity. */
export function rowLabel(data, rows, i) {
  const type = data.rowType[rows[i]];
  const opens = i === 0 || data.rowType[rows[i - 1]].quality !== type.quality;
  return opens && type.kind === 'set' ? type.fullName : type.label;
}

/** The name's type: uppercase and spaced out, so it reads easily, even rotated in the narrow card strip. */
export const nameText = 'font-sans text-[13px] font-semibold tracking-[0.08em] uppercase';

// How much of the rarity colour a row's name keeps, the rest the text colour, so it reads at 4.5:1 or more (WCAG 1.4.3)
// on its strip: the light theme needs more ink (gold on a pale strip is faint), the dark theme less.
const NAME_TINT = { light: '45%', dark: '72%' };

/** The rarity colour for a row's name, mixed toward the text colour so gold and orange stay readable. */
export const nameColor = (quality) => {
  const q = QUALITY_COLORS[quality];
  const mix = (pct) => `color-mix(in oklab, ${q.color} ${pct}, var(--color-ink))`;
  return q ? { color: `light-dark(${mix(NAME_TINT.light)}, ${mix(NAME_TINT.dark)})` } : undefined;
};
