/**
 * Where bulk edit's checkboxes sit, shared by the header's (StarTable) and each row's (StarRow) so they line up in
 * one column: the same cell width and padding, the box centred in the same hit area.
 */

/** The checkbox column's cell (header and rows alike): 16px box, 12px either side. */
export const CHECK_CELL = 'w-10 px-3';

/** Around a table's box: a bigger area to hit, 44px where touch is the main input, without moving the box. */
export const CHECK_HIT = '-m-2 flex items-center justify-center p-2 pointer-coarse:-m-3.5 pointer-coarse:p-3.5';

/** A phone card's box (and the page's, beside Sort by): 44px to hit, its 20px box at the card's left edge. */
export const CARD_CHECK = '-mx-3 flex size-11 shrink-0 items-center justify-center';

/**
 * The height of the bar over the table, the same for the Rows bar and the bulk edit bar that takes its place while
 * relics are selected (StarTable, StarBulkBar), so the rows don't move when the first box is ticked: the Rows bar's own
 * height, 60px, or 64px where touch is the main input (its controls are 44px).
 */
export const BAR_H = 'min-h-15 pointer-coarse:min-h-16';
