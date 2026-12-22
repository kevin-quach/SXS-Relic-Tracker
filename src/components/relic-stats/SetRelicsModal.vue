<script setup>
/**
 * Asks before collecting a set bonus also collects its set's relics (store.setRelicsAsk, relicRaise): a set bonus
 * only makes sense with them, at 3★ for 3-star and awakened for Awakened. Lists what would change; Continue does it
 * (with "Don't remind me again" ticked, it never asks again: store.setRelicsReminder), Cancel, Escape or the backdrop
 * leave everything as it was.
 */
import { computed, ref, watch } from 'vue';
import CenterModal from '../ui/CenterModal.vue';
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { maxStar, relicKey } from '../../core/model.js';

const store = useTrackerStore();
const max = maxStar(store.data);
const dontRemind = ref(false);

const open = computed({
  get: () => !!store.setRelicsAsk,
  set: (v) => !v && (store.setRelicsAsk = null),
});
watch(open, (o) => o && (dontRemind.value = false));

const ask = computed(() => {
  const a = store.setRelicsAsk;
  if (!a) return null;
  const [seriesId, rowKey, statKey, j] = a.key.split('-');
  const setId = store.data.relics.cells[seriesId]?.[rowKey]?.[statKey]?.[j];
  const set = store.data.relics.sets[setId];
  // Some of its relics have no box (conditional or another stat): those can't be collected here.
  const untracked = set.relics.some((id) => relicKey(store.data, id) === null);
  return { set, bonus: store.data.rowType[rowKey].label, untracked };
});
const name = (id) => store.data.relics.relics[id]?.name ?? '';
const stars = (n) => (n === max ? 'awakened' : `${n}★`);
// "Collect Horn of Abundance at 3★", "Pinnacle Radiance: 1★ → awakened".
const change = (r) => {
  if (r.was === null) return r.star ? `Collect ${name(r.id)}, ${r.star === max ? 'awakened' : `at ${r.star}★`}` : `Collect ${name(r.id)}`;
  return `${name(r.id)}: ${stars(r.was)} → ${stars(r.star)}`;
};
</script>

<template>
  <CenterModal v-model:open="open" title="Collect the set’s relics too?" size="sm">
    <template v-if="ask">
      <p class="text-sm">
        A set bonus needs its relics: a complete set all four collected, 3-star all four at 3★, awakened all four
        awakened.
      </p>
      <p class="mt-3 text-sm">
        Collecting <strong class="font-semibold">{{ ask.bonus }}</strong> for
        <strong class="font-semibold">{{ ask.set.name }}</strong> also:
      </p>
      <ul class="mt-2 list-disc space-y-1 pl-5 text-sm" data-set-relics-changes>
        <li v-for="r in store.setRelicsAsk.raise" :key="r.key">{{ change(r) }}</li>
      </ul>
      <p v-if="ask.untracked" class="mt-3 text-sm text-muted">Relics the tracker doesn’t count yet stay as they are.</p>
      <div class="mt-5 flex justify-center gap-2">
        <BaseButton data-set-relics-cancel @click="open = false">Cancel</BaseButton>
        <BaseButton variant="primary" autofocus data-set-relics-go @click="store.confirmSetRelics(!dontRemind)">Continue</BaseButton>
      </div>
      <label class="mt-4 flex cursor-pointer items-center justify-center gap-2 text-sm text-muted pointer-coarse:min-h-11">
        <input v-model="dontRemind" type="checkbox" class="size-4 accent-ink" data-set-relics-dont-remind />
        Don’t remind me again
      </label>
    </template>
  </CenterModal>
</template>
