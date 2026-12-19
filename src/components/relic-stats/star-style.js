/**
 * The look of a star level, shared by a box's star badge (RelicTick) and the popover's chosen star (RelicPopover):
 * not filled, just the border and text in the tier's colour (--star-N in app.css; the text mixed toward the ink so
 * yellow stays readable) on the surface, with a soft glow of that colour. Awakened has the holographic gradient
 * as its border and glows in --star-6.
 */
export function starStyle(star, awakened, glow = 8) {
  const c = awakened ? 'var(--star-6)' : `var(--star-${star})`;
  return {
    color: `color-mix(in oklab, ${c} 72%, var(--color-ink))`,
    borderColor: awakened ? 'transparent' : c,
    background: awakened
      ? 'linear-gradient(var(--color-surface), var(--color-surface)) padding-box, var(--star-holo) border-box'
      : 'var(--color-surface)',
    boxShadow: `0 0 ${glow}px color-mix(in oklab, ${c} 60%, transparent)`,
  };
}
