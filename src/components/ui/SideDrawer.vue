<script setup>
/**
 * A panel that slides in from the right, built on <dialog> so focus, Escape and the backdrop
 * work natively. Use with v-model:open.
 */
import { ref, watch, onMounted } from 'vue';

defineProps({ title: { type: String, required: true } });
const open = defineModel('open', { type: Boolean, default: false });
const dialog = ref(null);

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
    class="m-0 ml-auto h-dvh max-h-none w-full max-w-[440px] border-l border-line bg-surface p-0 text-ink shadow-card backdrop:bg-[#0e1226]/40 backdrop:backdrop-blur-[2px]"
    :aria-label="title"
    @close="open = false"
    @click="onClick"
  >
    <div class="flex h-full flex-col">
      <div class="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 class="text-2xl">{{ title }}</h2>
        <button
          type="button"
          class="flex size-9 items-center justify-center rounded-full text-muted hover:bg-raised hover:text-ink"
          aria-label="Close"
          @click="open = false"
        >
          <FaIcon icon="xmark" class="text-lg" />
        </button>
      </div>
      <div class="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
        <slot />
      </div>
    </div>
  </dialog>
</template>
