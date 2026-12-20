<script setup>
/**
 * Tracking: what counts (set bonuses, and how far your server has got: Server progress, one choice of the latest
 * relic series unlocked, with the regions listed under it, whose squares also set it)  and, on touch screens, how a tap collects (the interaction mode). The choices are button
 * groups like View's List / Table (the toolbar's "?" explains each). In the toolbar's Tracking menu and the
 * Settings drawer (tools.js); how the page looks is ViewPanel. `id` keeps its element ids unique, as both can be
 * on the page.
 */
import { computed, ref } from 'vue';
import SegmentedControl from '../ui/SegmentedControl.vue';
import FieldGroup from '../ui/FieldGroup.vue';
import NativeSelect from '../ui/NativeSelect.vue';
import { regionKey } from '../../core/model.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { hasTouch } from '../../composables/media.js';

const props = defineProps({
  id: { type: String, required: true },
  size: { type: String, default: 'md' }, // the controls' size ("lg" in the drawer, for fingers)
});
const store = useTrackerStore();

const SETS = [
  { key: 'on', label: 'Relics and sets', icon: 'layer-group' },
  { key: 'off', label: 'Relics only', icon: 'gem' },
];
const MODES = [
  { key: 'default', label: 'Default', icon: 'circle-info' },
  { key: 'one-tap', label: 'One tap', icon: 'hand-pointer' },
];

// Server progress's choices: the start (the start regions, always unlocked), then each later region's relic series
// in unlock order, grouped by region. A choice's value is how far along the unlock line it is.
const groups = computed(() => {
  const out = [];
  store.unlockLine.forEach((s, i) => {
    const region = store.data.regionById[regionKey(s)];
    if (out.at(-1)?.region !== region) out.push({ region, options: [] });
    out.at(-1).options.push({ value: String(i + 1), label: s.name });
  });
  return out;
});
const progress = computed({
  get: () => (store.serverProgress === null ? '' : String(store.serverProgress)),
  set: (v) => v !== '' && store.setServerProgress(+v),
});

// The regions under it, in map order: its season as S1, S2 … (worked out from map order: regionSeason; a lock for
// the start regions), its name and a square per relic series, filled when it's unlocked. A later region's squares
// are buttons, like a star rating: one unlocks up to its relic series (and locks what's after), and the last one
// unlocked steps back one. Each knows its point on the unlock line.
const regions = computed(() =>
  store.data.regions
    .map((r) => ({ ...r, ...store.regionStatus(r.id) }))
    .filter((r) => r.total)
    .map((r) => ({
      ...r,
      // For screen readers: the squares show it.
      status: r.on === r.total ? 'all unlocked' : r.on ? `${r.on} of ${r.total} relic series unlocked` : 'locked',
      squares: r.start
        ? null
        : store.unlockLine.flatMap((s, i) => (regionKey(s) === r.id ? [{ point: i + 1, name: s.name }] : [])),
    })),
);
// Where a square takes the progress: up to its relic series, or one back from the latest unlocked.
const target = (point) => (store.serverProgress === point ? point - 1 : point);
function pickSquare(point) {
  store.setServerProgress(target(point));
  preview.value = null; // shown; the next hover previews again
}
// Hovering a square (or focusing it with the keyboard) previews it on every region's squares: those it would unlock
// get a light fill, those it would lock fade. Not on touch, where a tap acts at once.
const preview = ref(null); // the hovered square's target point, or null
const onEnter = (e, point) => e.pointerType === 'mouse' && (preview.value = target(point));
const onFocus = (e, point) => e.target.matches(':focus-visible') && (preview.value = target(point));
function squareClass(on, point) {
  const p = preview.value;
  if (p === null) return on ? 'border-accent bg-accent' : 'border-line-strong group-hover/sq:border-accent';
  if (point <= p) return on ? 'border-accent bg-accent' : 'border-accent bg-accent/35'; // stays on / would unlock
  return on ? 'border-accent bg-accent opacity-35' : 'border-line-strong'; // would lock / stays locked
}

const sets = (key) => (key === 'on') !== store.state.sb && store.toggleSetBonuses();
const uid = (part) => `${props.id}-${part}`;
</script>

<template>
  <div class="space-y-4" data-tracking-panel>
    <FieldGroup :id="uid('sets')" title="Set bonuses">
      <SegmentedControl
        :model-value="store.state.sb ? 'on' : 'off'"
        :options="SETS"
        :size="size"
        item="choice"
        :aria-labelledby="uid('sets')"
        :data-choices="uid('sets')"
        @update:model-value="sets"
      />
    </FieldGroup>
    <FieldGroup v-if="store.unlockLine.length" :id="uid('server-progress')" title="Server progress" hint="The latest relic series your server has unlocked.">
      <NativeSelect v-model="progress" :size="size" :aria-labelledby="uid('server-progress')" data-server-progress>
        <option v-if="store.serverProgress === null" value="" disabled>Custom (switched on cards)</option>
        <option value="0">Start regions only</option>
        <optgroup v-for="g in groups" :key="g.region.id" :label="`Season ${store.regionStatus(g.region.id).season} · ${g.region.name}`">
          <option v-for="o in g.options" :key="o.value" :value="o.value">{{ g.region.name }} · {{ o.label }}</option>
        </optgroup>
      </NativeSelect>
      <!-- What that unlocks, region by region; select a square to set it there. -->
      <ul class="mt-2" aria-label="Regions unlocked">
        <li v-for="r in regions" :key="r.id" class="flex items-center gap-2.5 text-sm" :data-region-status="r.id">
          <!-- Its season as S1, S2 …, or a lock for a start region (always unlocked); read out in full. -->
          <span class="flex w-5 shrink-0 justify-center text-xs font-semibold text-muted" data-region-season>
            <FaIcon v-if="r.start" icon="lock" class="text-[10px]" aria-hidden="true" />
            <span v-else aria-hidden="true">S{{ r.season }}</span>
            <span class="sr-only">{{ r.start ? 'Start region' : `Season ${r.season}` }}:</span>
          </span>
          <span class="min-w-0 flex-1 truncate">{{ r.name }}<span class="sr-only" data-region-state>, {{ r.status }}</span></span>
          <!-- A square per relic series, right-aligned in a column wide enough for three (the most a region has). A start
               region's are just shown; a later region's are buttons with a bigger hit area than the square. -->
          <span v-if="!r.squares" class="flex justify-end" :class="[size === 'lg' ? 'w-24' : 'w-[4.5rem]']" aria-hidden="true">
            <span v-for="(on, i) in r.flags" :key="i" class="flex items-center justify-center" :class="size === 'lg' ? 'size-8' : 'size-6'">
              <span class="size-2.5 rounded-xs border" :class="on ? 'border-accent bg-accent' : 'border-line-strong'" />
            </span>
          </span>
          <span v-else class="flex justify-end" :class="[size === 'lg' ? 'w-24' : 'w-[4.5rem]']">
            <button
              v-for="(sq, i) in r.squares"
              :key="sq.point"
              type="button"
              class="group/sq flex items-center justify-center rounded-xs hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent"
              :class="size === 'lg' ? 'size-8' : 'size-6'"
              :aria-pressed="String(r.flags[i])"
              :aria-label="store.serverProgress === sq.point ? `${sq.name}: latest unlocked, select to lock it` : `Unlock up to ${r.name} · ${sq.name}`"
              :title="`${r.name} · ${sq.name}`"
              data-progress-square
              @click="pickSquare(sq.point)"
              @pointerenter="onEnter($event, sq.point)"
              @pointerleave="preview = null"
              @focus="onFocus($event, sq.point)"
              @blur="preview = null"
            >
              <span class="size-2.5 rounded-xs border transition-[background-color,border-color,opacity]" :class="squareClass(r.flags[i], sq.point)" />
            </button>
          </span>
        </li>
      </ul>
    </FieldGroup>
    <FieldGroup v-if="hasTouch" :id="uid('interaction')" title="Interaction mode">
      <SegmentedControl
        :model-value="store.oneTap ? 'one-tap' : 'default'"
        :options="MODES"
        :size="size"
        item="choice"
        :aria-labelledby="uid('interaction')"
        :data-choices="uid('interaction')"
        @update:model-value="store.oneTap = $event === 'one-tap'"
      />
    </FieldGroup>
  </div>
</template>
