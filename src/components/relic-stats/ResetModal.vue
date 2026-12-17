<script setup>
/**
 * Asks before Reset (toolbar and quick toolbar) goes back to a fresh server. Cancel has focus first, so a stray
 * Enter doesn't reset anything.
 */
import CenterModal from '../ui/CenterModal.vue';
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { startRegionsText } from './reset.js';

const store = useTrackerStore();
// A sticker from public/stickers/ (165×165, shown at 150px): faint, in the dialog's top-left corner behind the
// title, spilling past the header into the body. The open dialog is the positioning frame (and clips it).
const sticker = `${import.meta.env.BASE_URL}stickers/${encodeURIComponent("Akane - I'm Out.png")}`;

async function reset() {
  store.resetOpen = false;
  await store.resetProgress();
}
function exportFirst() {
  store.resetOpen = false;
  store.exportOpen = true;
}
</script>

<template>
  <CenterModal v-model:open="store.resetOpen" title="Reset to a fresh start?" size="sm">
    <template #header>
      <img
        :src="sticker"
        alt=""
        width="150"
        height="150"
        class="pointer-events-none absolute top-0 left-0 size-[150px] opacity-10"
      />
      <h2 class="relative text-2xl">Reset to a fresh start?</h2>
    </template>
    <p class="text-sm">Goes back to the state of a fresh server:</p>
    <ul class="mt-2 list-disc space-y-1 pl-5 text-sm">
      <li>Clears every tick and star</li>
      <li>Turns set bonuses on</li>
      <li v-if="startRegionsText">
        Unlocks only {{ startRegionsText }}; every other region is hidden and its relic series switched off
      </li>
      <li v-else>Switches every relic series on</li>
    </ul>
    <p class="mt-4 text-sm text-muted">
      This can’t be undone.
      <button type="button" class="font-semibold text-accent underline underline-offset-2 hover:decoration-2" @click="exportFirst">
        Export a code first
      </button>
      to keep a copy.
    </p>
    <div class="mt-5 flex justify-end gap-2">
      <BaseButton autofocus @click="store.resetOpen = false">Cancel</BaseButton>
      <BaseButton variant="danger" @click="reset"><FaIcon icon="rotate-left" class="text-[13px]" />Reset</BaseButton>
    </div>
  </CenterModal>
</template>
