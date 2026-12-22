<script setup>
/**
 * A set's relics and bonuses, as the game lists them under a relic or a set: its four relics (two to a row), then its
 * three bonuses in zebra stripes. A collected relic is in colour (its icon, bright bold text; no fill or border), a
 * missing one greyed out; a collected bonus is lit (an ink fill, like a primary button: light with dark text in dark
 * mode), the rest greyed out; screen readers hear which. A relic the tracker has no box for yet (a conditional or
 * flat-stat one, or another stat) is in red, so it isn't taken for a missing one.
 * In RelicDetails and SetDetails, the tracker and a share alike (through useTrackerView).
 *   setId: the set; title: the relics' heading ("Relics", or the set's name under a relic, after "Set");
 *   current: the relic the details are about (aria-current); tiers: a share's set bonuses ({ key, label, on }), else
 *   the set's boxes; foldable: starts as one line ("Set  Elysian Radiance ▸", a button) that opens to the rest, open
 *   or folded per browser (`set-details-open`): the relic popover, where the set is extra
 */
import { computed } from 'vue';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import RelicImage from './RelicImage.vue';
import { qualityGlow } from '../../data/index.js';
import { useTrackerView } from '../../composables/useTrackerView.js';
import { relicKey, setBonusKeys } from '../../core/model.js';

const props = defineProps({
  setId: { type: String, required: true },
  title: { type: String, default: 'Relics' },
  named: { type: Boolean, default: false }, // the heading is "Set", then the title (the set's name) at its right
  current: { type: String, default: null },
  tiers: { type: Array, default: null },
  foldable: { type: Boolean, default: false },
});
const open = usePersistentRef('set-details-open', false);
const shown = computed(() => !props.foldable || open.value);
const view = useTrackerView();

const set = computed(() => view.data.relics.sets[props.setId]);
// The set's relics: on is null for one with no box.
const relics = computed(() =>
  set.value.relics.map((id) => {
    const key = relicKey(view.data, id);
    return { id, name: view.data.relics.relics[id]?.name ?? '', on: key ? view.isTicked(key) : null };
  }),
);
const bonuses = computed(() => props.tiers ?? setBonusKeys(view.data, props.setId).map((t) => ({ ...t, on: view.isTicked(t.key) })));
const effectOf = (label) => set.value.bonuses.find((b) => b.label === label)?.effect;
// A set bonus: lit when collected; greyed out on a faint fill when not.
const lit = (on) => (on ? 'bg-ink font-semibold text-surface' : 'bg-ink/6 text-muted');
// A relic: in colour when collected, greyed out when not, red when the tracker has no box for it yet.
const relicRow = (on) => (on === null ? 'text-warn' : on ? 'font-semibold text-ink' : 'text-muted');
</script>

<template>
  <!-- Folded: one line, the set's name; selecting it opens (or folds) the rest. -->
  <button
    v-if="foldable"
    type="button"
    class="-mx-1 mt-3 flex w-[calc(100%+0.5rem)] items-center gap-3 rounded-xs px-1 py-1 text-left text-xs font-semibold text-muted hover:bg-ink/6 hover:text-ink pointer-coarse:min-h-11"
    :class="open && 'mb-0.5'"
    :aria-expanded="String(open)"
    data-set-fold
    @click="open = !open"
  >
    <span class="shrink-0">Set</span>
    <span class="flex min-w-0 flex-1 items-baseline justify-end gap-1.5">
      <span class="truncate text-ink">{{ title }}</span>
    </span>
    <FaIcon icon="chevron-right" class="shrink-0 text-[10px] transition-transform" :class="open && 'rotate-90'" aria-hidden="true" />
  </button>
  <p v-else class="mt-4 mb-1.5 flex items-baseline justify-between gap-3 text-xs font-semibold text-muted">
    <span>{{ named ? 'Set' : title }}</span>
    <span class="flex min-w-0 items-baseline gap-2">
      <span v-if="named" class="truncate text-ink">{{ title }}</span>
    </span>
  </p>
  <template v-if="shown">
  <ul class="grid grid-cols-2 gap-1" data-set-relics>
    <li
      v-for="r in relics"
      :key="r.id"
      class="flex min-w-0 items-center gap-2 py-0.5 text-xs"
      :class="relicRow(r.on)"
      :title="r.on === null ? 'Not tracked yet' : null"
      :aria-current="r.id === current || null"
      :data-relic-collected="r.on || null"
    >
      <RelicImage
        :id="r.id"
        class="h-6 w-7 shrink-0"
        :class="r.on !== true && 'opacity-60 grayscale'"
        :style="{ background: qualityGlow(set.quality, 35) }"
      />
      <span class="relative truncate">{{ r.name }}<span class="sr-only">, {{ r.on === null ? 'not tracked yet' : r.on ? 'collected' : 'not collected' }}</span></span>
    </li>
  </ul>

  <template v-if="bonuses.length">
    <p class="mt-4 mb-1.5 text-xs font-semibold text-muted">Set bonuses</p>
    <ul class="grid grid-cols-[auto_1fr] items-baseline gap-y-0.5 text-[13px]" data-set-tiers>
      <li
        v-for="(t, i) in bonuses"
        :key="t.key"
        class="col-span-2 grid grid-cols-subgrid gap-x-3 rounded-xs px-2 py-0.5"
        :class="t.on ? lit(true) : ['text-muted', i % 2 === 0 && 'bg-ink/6']"
        :data-tier-collected="t.on || null"
      >
        <span>{{ t.label }}</span>
        <span>{{ effectOf(t.label) }}<span class="sr-only">, {{ t.on ? 'collected' : 'not collected' }}</span></span>
      </li>
    </ul>
  </template>
  </template>
</template>
