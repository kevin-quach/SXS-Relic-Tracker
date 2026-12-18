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
    <p class="text-sm">Goes back to the state of a fresh server:</p>
    <ul class="mt-2 list-disc space-y-1 pl-5 text-sm">
      <li>Clears every collected relic and set bonus, and all stars</li>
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
