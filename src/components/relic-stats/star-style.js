/**
 * The look of a star level, shared by a box's star badge (RelicTick) and the popover's chosen star (RelicPopover).
 * Neutral for 0★–5★ (no colour per star; a box's badge takes its rarity's border, RelicTick). Awakened stands
 * out: the holographic gradient (--star-holo in app.css) as its border, its text and a soft glow in --star-6.
 */
export function starStyle(awakened, glow = 8) {
  if (!awakened) return { color: 'var(--color-ink)', borderColor: 'var(--color-muted)', background: 'var(--color-surface)' };
  return {
    color: 'color-mix(in oklab, var(--star-6) 72%, var(--color-ink))',
    borderColor: 'transparent',
    background: 'linear-gradient(var(--color-surface), var(--color-surface)) padding-box, var(--star-holo) border-box',
    boxShadow: `0 0 ${glow}px color-mix(in oklab, var(--star-6) 60%, transparent)`,
  };
}
