<script setup>
import { computed } from 'vue';
import SideDrawer from '../ui/SideDrawer.vue';
import ToggleSwitch from '../ui/ToggleSwitch.vue';
import BaseButton from '../ui/BaseButton.vue';
import StatValueInput from './StatValueInput.vue';
import { useTrackerStore } from '../../stores/tracker.js';

const store = useTrackerStore();

function clearAll() {
  if (window.confirm('Clear every tick and star? This can’t be undone.')) store.clearTicks();
}
const data = store.data;

const editCounts = computed({
  get: () => store.editMode,
  set: (v) => v !== store.editMode && store.toggleEditMode(),
});

// One group per row type, with a field for each stat that some series has boxes for in that row.
const used = (row, stat) => data.series.some((s) => s.counts[row]?.[stat]);
const groups = computed(() =>
  data.rowTypes
    .map((r) => ({
      title: r.valueLabel || `Each ${r.fullName.toLowerCase()} bonus`,
      fields: data.stats
        .filter((s) => used(r.key, s.key))
        .map((s) => ({ key: `${r.key}-${s.key}`, row: r.key, stat: s.key, label: s.label })),
    }))
    .filter((g) => g.fields.length),
);
</script>

<template>
  <SideDrawer v-model:open="store.settingsOpen" title="Settings">
    <section class="mb-7">
      <h3 class="eyebrow mb-3">Box counts</h3>
      <ToggleSwitch v-model="editCounts" label="Edit box counts" />
      <p class="mt-1.5 text-sm text-faint">Change how many boxes each cell has, for example after a game update.</p>
    </section>

    <section class="mb-7">
      <div class="mb-1 flex items-center justify-between gap-3">
        <h3 class="eyebrow">Stat values</h3>
        <button
          type="button"
          class="text-sm font-medium text-accent underline-offset-2 hover:underline disabled:text-faint disabled:no-underline"
          :disabled="!store.hasEditedValues"
          @click="store.resetValues()"
        >
          Reset to defaults
        </button>
      </div>
      <p class="mb-4 text-sm text-faint">
        The % each box adds at level 1 with no stars, from the wiki. Stars multiply relic values on top. Empty
        fields (dashed) still count as ticks but add 0% until you enter a value.
      </p>
      <div v-for="g in groups" :key="g.title" class="mb-5">
        <h4 class="mb-2 font-display text-base font-semibold">{{ g.title }}</h4>
        <div class="grid grid-cols-3 gap-x-3 gap-y-3">
          <StatValueInput v-for="f in g.fields" :key="f.key" :row="f.row" :stat="f.stat" :label="f.label" />
        </div>
      </div>
    </section>

    <section>
      <h3 class="eyebrow mb-3">Progress</h3>
      <BaseButton variant="danger" :disabled="!store.hasTicks" @click="clearAll">Clear all ticks</BaseButton>
      <p class="mt-1.5 text-sm text-faint">Clears every tick and star. This can’t be undone; export a code first to keep a copy.</p>
    </section>
  </SideDrawer>
</template>
