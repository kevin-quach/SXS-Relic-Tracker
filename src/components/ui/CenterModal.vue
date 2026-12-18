<script setup>
/**
 * A panel centred over the page, built on <dialog> like SideDrawer (same backdrop), so focus, Escape and the
 * backdrop work natively. Use with v-model:open. The header slot replaces the plain title; the dialog element
 * is exposed as `el`, for things that must be drawn inside it (the page outside a modal dialog is inert).
 *   size: "lg" (default, 768px wide) or "sm" (384px)
 */
import { ref, watch, onMounted } from 'vue';

defineProps({ title: { type: String, required: true }, size: { type: String, default: 'lg' } });
const open = defineModel('open', { type: Boolean, default: false });
const dialog = ref(null);
defineExpose({ el: dialog });

function sync(v) {
  const d = dialog.value;
  if (!d) return;
  if (v && !d.open) d.showModal();
  if (!v && d.open) d.close();
}
watch(open, sync);
onMounted(() => sync(open.value));

// A click on the dialog element itself (not its content) is a click on the backdrop.
const onClick = (e) => e.target === dialog.value && (open.value = false);
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-[#0e1226]/40 backdrop:backdrop-blur-[2px] [&:not([open])]:hidden"
    :class="size === 'sm' ? 'max-w-sm' : 'max-w-3xl'"
    :aria-label="title"
    @close="open = false"
    @click="onClick"
  >
    <div class="flex items-start gap-4 border-b border-line px-5 py-4">
      <div class="min-w-0 flex-1">
        <slot name="header"><h2 class="text-2xl">{{ title }}</h2></slot>
      </div>
      <button
        type="button"
        class="-mt-1 -mr-1 flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-raised hover:text-ink"
        aria-label="Close"
        @click="open = false"
      >
        <FaIcon icon="xmark" class="text-lg" />
      </button>
    </div>
    <div class="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
      <slot />
    </div>
  </dialog>
</template>
