/**
 * Row look per "tone" in row-types.json, shared by the card rows (SeriesRow) and the table (SeriesTable).
 * Add an entry here when adding a tone. Relic rows show their name as a quality badge; set rows as plain,
 * indented text.
 */
export const TONES = {
  m1: { row: 'bg-tone-m1', quality: 'Mythic' },
  m2: { row: 'bg-tone-m2', label: 'text-muted sm:pl-3' },
  l1: { row: 'bg-tone-l1', quality: 'Legendary' },
  l2: { row: 'bg-tone-l2', label: 'text-muted sm:pl-3' },
  e1: { row: 'bg-tone-e1', quality: 'Epic' },
  e2: { row: 'bg-tone-e2', label: 'text-muted sm:pl-3' },
};

export const toneOf = (rowType) => TONES[rowType.tone] || { row: '', label: '' };
