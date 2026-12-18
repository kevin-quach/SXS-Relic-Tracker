<script setup>
/**
 * Pill button.
 *   variant "chip"    outlined, for toolbars (default)
 *   variant "primary" solid dark, for the main action in a panel
 *   variant "danger"  outlined in the warning colour
 * Pass `pressed` (true/false) to make it a toggle button with aria-pressed. A toggle keeps the same label in
 * both states; its state shows as the pressed style, and its `icon` turns into a check mark while pressed.
 */
defineProps({
  variant: { type: String, default: 'chip' },
  pressed: { type: Boolean, default: undefined },
  icon: { type: String, default: '' },
});
</script>

<template>
  <button
    type="button"
    :aria-pressed="pressed === undefined ? undefined : String(pressed)"
    class="inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors disabled:cursor-default disabled:opacity-45"
    :class="{
      'border border-line bg-surface text-ink hover:enabled:bg-raised': variant === 'chip' && !pressed,
      'border border-accent-rail bg-accent-wash text-accent': variant === 'chip' && pressed,
      'bg-ink text-surface hover:enabled:opacity-90': variant === 'primary',
      'border border-warn/50 bg-surface text-warn hover:enabled:bg-warn-wash': variant === 'danger',
    }"
  >
    <FaIcon v-if="icon" :icon="pressed ? 'check' : icon" class="text-[13px]" aria-hidden="true" />
    <slot />
  </button>
</template>
