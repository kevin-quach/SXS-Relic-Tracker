<script setup>
/**
 * Asks before Reset (toolbar and quick toolbar) goes back to a fresh server. Reset stays disabled until RESET is
 * typed (as GitHub asks for a repository's name before deleting it), so a stray tap or Enter can't wipe progress.
 */
import { ref, watch } from 'vue';
import CenterModal from '../ui/CenterModal.vue';
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { startRegionsText } from './reset.js';

const store = useTrackerStore();
const WORD = 'RESET';
const typed = ref('');
const confirmed = () => typed.value.trim() === WORD;
watch(
  () => store.resetOpen,
  (open) => open && (typed.value = ''),
);

async function reset() {
  if (!confirmed()) return;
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
    <label for="reset-confirm" class="mt-4 block text-sm">
      Type <strong class="font-mono font-semibold">{{ WORD }}</strong> to confirm.
    </label>
    <input
      id="reset-confirm"
      autofocus
      v-model="typed"
      type="text"
      autocomplete="off"
      autocapitalize="characters"
      spellcheck="false"
      class="field mt-2 block w-full font-mono text-sm"
      data-reset-confirm
      @keydown.enter.prevent="reset"
    />
    <div class="mt-5 flex justify-end gap-2">
      <BaseButton @click="store.resetOpen = false">Cancel</BaseButton>
      <BaseButton variant="danger" :disabled="!confirmed()" data-reset-go @click="reset">
        <FaIcon icon="rotate-left" class="text-[13px]" />Reset
      </BaseButton>
    </div>
  </CenterModal>
</template>
