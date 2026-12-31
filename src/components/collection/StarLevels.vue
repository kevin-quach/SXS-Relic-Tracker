<script setup>
/**
 * The top of the Collection Tracker (straight on the page, no card): Your levels, which every value in the table
 * follows. Relic level; **Server progress**, a button opening a menu with the same panel as the Special Stat
 * Summary's Tracking menu (ServerProgress, shared state), from which the season comes (the latest region unlocked:
 * Aqualis is Season 1; worked out by the page, `season`); and Season level, up to that season's max. The page keeps
 * the levels (per browser). Their fields' borders are the cards' colour (`line`), like the search's.
 */
import { computed } from 'vue';
import NumberInput from '../ui/NumberInput.vue';
import DropdownMenu from '../ui/DropdownMenu.vue';
import FieldGroup from '../ui/FieldGroup.vue';
import ServerProgress from '../relic-stats/ServerProgress.vue';
import { regionKey } from '../../core/model.js';
import { hasTouch } from '../../composables/media.js';
import { useTrackerStore } from '../../stores/tracker.js';

const props = defineProps({
  catalog: { type: Object, required: true },
  season: { type: Object, default: null }, // the catalog season Server progress gives ({ id, name, max, number }), or null
});
const level = defineModel('level', { type: Number, required: true });
const seasonLevel = defineModel('seasonLevel', { type: Number, required: true });

const store = useTrackerStore();
const seasonMax = computed(() => props.season?.max ?? 0);
const clamp = (raw, lo, hi) => Math.min(hi, Math.max(lo, Math.floor(+raw) || lo));
const setLevel = (raw) => (level.value = clamp(raw, 1, props.catalog.maxLevel));
const setSeasonLevel = (raw) => (seasonLevel.value = clamp(raw, 0, seasonMax.value));

// The button's text: the latest relic series unlocked, as the select in the menu says it.
const progressText = computed(() => {
  const p = store.serverProgress;
  if (p === null) return 'Custom';
  if (p === 0) return 'Start regions only';
  const s = store.unlockLine[p - 1];
  return `${store.data.regionById[regionKey(s)].name} · ${s.name}`;
});
const size = computed(() => (hasTouch.value ? 'lg' : 'md'));
</script>

<template>
  <section class="flex flex-col gap-3" aria-labelledby="star-levels">
    <h2 id="star-levels" class="eyebrow">Your levels</h2>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-[8rem_minmax(0,18rem)_8rem]">
      <label class="flex flex-col gap-1 text-sm font-medium">
        Relic level
        <NumberInput
          :value="level"
          :min="1"
          :max="catalog.maxLevel"
          class="h-9 border-line focus:border-accent-rail pointer-coarse:h-11"
          data-relic-level
          @commit="setLevel"
        />
      </label>
      <div class="col-span-2 flex flex-col gap-1 text-sm font-medium max-sm:order-first sm:col-span-1">
        <span id="star-server-progress">Server progress</span>
        <DropdownMenu id="star-server-progress-menu" label="Server progress" fit class="w-full">
          <template #trigger="{ open, toggle, attrs }">
            <button
              type="button"
              v-bind="attrs"
              aria-labelledby="star-server-progress star-server-progress-value"
              class="relative flex w-full cursor-pointer items-center rounded-ctl border bg-surface pr-9 pl-3 text-left text-sm font-normal text-ink hover:border-accent-rail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              :class="[size === 'lg' ? 'h-11' : 'h-9', open ? 'border-accent-rail' : 'border-line']"
              data-server-progress-button
              @click="toggle"
            >
              <span id="star-server-progress-value" class="truncate">{{ progressText }}</span>
              <FaIcon
                icon="chevron-down"
                class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted transition-transform"
                :class="{ 'rotate-180': open }"
                aria-hidden="true"
              />
            </button>
          </template>
          <FieldGroup id="star-server-progress-panel" title="Server progress" hint="The latest relic series your server has unlocked.">
            <ServerProgress id="star-server-progress-panel" :size="size" />
          </FieldGroup>
        </DropdownMenu>
      </div>
      <label class="flex flex-col gap-1 text-sm font-medium" :class="{ 'text-muted': !season }">
        Season level
        <NumberInput
          :value="season ? seasonLevel : 0"
          :min="0"
          :max="seasonMax"
          :disabled="!season"
          class="h-9 border-line focus:border-accent-rail disabled:opacity-50 pointer-coarse:h-11"
          data-season-level
          @commit="setSeasonLevel"
        />
      </label>
    </div>
    <p class="text-sm text-muted" data-season-note>
      <template v-if="season">Season {{ season.number }}, {{ season.name }}, from Server progress: its bonus counts at your season level (up to {{ season.max }}).</template>
      <template v-else>No season yet: Server progress is at the start regions, so there's no season bonus.</template>
      Conditional relics are counted with their condition maxed out: every trigger up to the limit at your level.
    </p>
  </section>
</template>
