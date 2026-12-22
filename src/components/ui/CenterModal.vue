<script setup>
/**
 * A panel centred over the page, built on <dialog> like SideDrawer (same backdrop), so focus, Escape and the
 * backdrop work natively. Use with v-model:open. The header slot replaces the plain title (the close button sits
 * over its top right corner, so the header's content gets the full width: keep its first line clear with pr-10,
 * as the plain title does); the dialog element
 * is exposed as `el`, for things that must be drawn inside it (the page outside a modal dialog is inert).
 *   size: "lg" (default, 768px wide), "xl" (1024px) or "sm" (384px)
 *   full: fills the screen on phones (under 640px), for long content such as the stat details
 * The footer slot, if given, is a bar under the scrolling content, its top border across the whole modal like the
 * header's bottom one (a note that belongs to all of it).
 */
import { ref } from 'vue';
import CloseButton from './CloseButton.vue';
import { useModalDialog } from '../../composables/useModalDialog.js';

defineProps({
  title: { type: String, required: true },
  size: { type: String, default: 'lg' },
  full: { type: Boolean, default: false },
});
const open = defineModel('open', { type: Boolean, default: false });
const dialog = ref(null);
defineExpose({ el: dialog });

useModalDialog(dialog, open);

// A click on the dialog element itself (not its content) is a click on the backdrop.
const onClick = (e) => e.target === dialog.value && (open.value = false);
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-card border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-scrim backdrop:backdrop-blur-[2px] [&:not([open])]:hidden"
    :class="[
      { sm: 'max-w-sm', lg: 'max-w-3xl', xl: 'max-w-5xl' }[size],
      full && 'max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0',
    ]"
    :aria-label="title"
    @close="open = false"
    @click="onClick"
  >
    <div class="relative border-b border-line px-5 py-4" :class="full && 'max-sm:pt-[max(1rem,env(safe-area-inset-top))]'">
      <slot name="header"><h2 class="pr-10 text-2xl">{{ title }}</h2></slot>
      <CloseButton
        class="absolute top-3 right-4"
        :class="full && 'max-sm:top-[max(0.75rem,calc(env(safe-area-inset-top)-0.25rem))]'"
        @click="open = false"
      />
    </div>
    <div class="flex-1 overflow-y-auto overscroll-contain px-5 py-5" :class="full && !$slots.footer && 'max-sm:pb-[max(1.25rem,env(safe-area-inset-bottom))]'">
      <slot />
    </div>
    <div v-if="$slots.footer" class="border-t border-line px-5 py-3" :class="full && 'max-sm:pb-[max(0.75rem,env(safe-area-inset-bottom))]'" data-modal-footer>
      <slot name="footer" />
    </div>
  </dialog>
</template>
