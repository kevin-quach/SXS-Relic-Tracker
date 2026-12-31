<script setup>
/**
 * The Collection Tracker's Filters, above its table: a card that folds like the Collection summary (its header says
 * how many filters are on and how many relics show; remembered per browser, `star-filters-open`; until chosen, open,
 * but folded on phones), then, under the card, the search and Reset filters. The page keeps the state.
 */
import { computed } from 'vue';
import ChipFilter from '../ui/ChipFilter.vue';
import MultiSelect from '../ui/MultiSelect.vue';
import SegmentedControl from '../ui/SegmentedControl.vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import ElementIcon from '../ui/ElementIcon.vue';
import BaseButton from '../ui/BaseButton.vue';
import { ELEMENTS, QUALITY_COLORS } from '../../data/index.js';
import {
  OTHER,
  OTHER_ID,
  SPECIAL_PROPS,
  STAR_QUALITIES,
  STAT_GROUPS,
  STAT_PRESET_PROPS,
  filterCount,
  statGroup,
} from '../../core/collection/table.js';
import { hasTouch, mobile } from '../../composables/media.js';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { propName } from '../../core/collection/value.js';

const props = defineProps({
  catalog: { type: Object, required: true },
  regions: { type: Array, required: true }, // [{ id, name }] in page order
  shown: { type: Number, required: true },
  unreleased: { type: Number, default: 0 }, // relics the server hasn't released yet (Server progress)
});
const filters = defineModel('filters', { type: Object, required: true });
const query = defineModel('query', { type: String, required: true });
defineEmits(['reset']);

// The Stats filter, a select that picks several (MultiSelect): All, Offense and Survival, a divider, then every
// effect stat relics have, under its group's heading: the special stats in stats.json order, ATK, DEF, HP, SPD (flat, then %),
// the rest by name. A % stat that's also flat reads "ATK %".
const ORDER = [
  ...Object.values(SPECIAL_PROPS),
  'Attack',
  'Defence',
  'MaxHp',
  'Speed',
  'BaseAttackPercent',
  'BaseDefencePercent',
  'BaseMaxHpPercent',
  'BaseSpeedPercent',
];
const usedProps = computed(() => [...new Set(props.catalog.relics.map((r) => r.prop).filter(Boolean))]);
const statLabels = computed(() =>
  Object.fromEntries(
    usedProps.value.map((p) => [p, `${propName(props.catalog, p)}${statGroup(p) === 'pct' ? ' %' : ''}`]),
  ),
);
const rank = (p) => (ORDER.includes(p) ? ORDER.indexOf(p) : ORDER.length);
const statGroups = computed(() =>
  STAT_GROUPS.map((g) => ({
    label: g.label,
    options: usedProps.value
      .filter((p) => statGroup(p) === g.key)
      .sort((a, b) => rank(a) - rank(b) || statLabels.value[a].localeCompare(statLabels.value[b])),
  })).filter((g) => g.options.length),
);
const statPresets = computed(() =>
  STAT_PRESET_PROPS.map((p) => ({
    ...p,
    options: p.options.filter((o) => usedProps.value.includes(o)),
  })),
);

const set = (patch) => (filters.value = { ...filters.value, ...patch });
const toggle = (key, option) => {
  const list = filters.value[key];
  set({
    [key]: list.includes(option) ? list.filter((o) => o !== option) : [...list, option],
  });
};
// Not released yet: relics whose relic series Server progress hasn't unlocked; hidden unless shown.
const RELEASED = [
  { key: 'released', label: 'Hide' },
  { key: 'all', label: 'Show' },
];
const releasedModel = computed({ get: () => filters.value.released, set: (v) => set({ released: v }) });
const n = (x) => x.toLocaleString('en-US');
const status = computed({
  get: () => filters.value.status,
  set: (v) => set({ status: v }),
});
const regionIds = computed(() => [...props.regions.map((r) => r.id), OTHER_ID]);
const regionNames = computed(() => ({
  ...Object.fromEntries(props.regions.map((r) => [r.id, r.name])),
  [OTHER_ID]: OTHER,
}));
const active = computed(() => filterCount(filters.value) > 0 || query.value.trim() !== '');
const count = computed(() => filterCount(filters.value));
// Whether the filters are unfolded: as last chosen, else open but folded on phones.
const filtersChoice = usePersistentRef('star-filters-open', null);
const filtersOpen = computed({
  get: () => filtersChoice.value ?? !mobile.value,
  set: (v) => (filtersChoice.value = v),
});

const STATUS = [
  { key: 'all', label: 'All' },
  { key: 'collected', label: 'Collected' },
  { key: 'missing', label: 'Missing' },
];
const total = computed(() => props.catalog.relics.length.toLocaleString('en-US'));
</script>

<template>
  <div class="flex flex-col gap-3">
    <section class="card" aria-labelledby="star-filters-head">
      <h2 id="star-filters-head">
        <button
          type="button"
          class="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-left transition-colors hover:bg-row-hover sm:px-6"
          :class="filtersOpen ? 'rounded-t-card' : 'rounded-card'"
          :aria-expanded="String(filtersOpen)"
          aria-controls="star-filters"
          data-star-filters-toggle
          @click="filtersOpen = !filtersOpen"
        >
          <span class="eyebrow text-ink">Filters</span>
          <span v-if="count" class="rounded-xs bg-accent px-1.5 font-mono text-[11px] text-surface" data-star-filter-count>
            {{ count }} on
          </span>
          <span class="font-mono text-sm text-muted" aria-live="polite" data-star-count>
            {{ shown.toLocaleString('en-US') }} / {{ total }} relics
          </span>
          <FaIcon
            icon="chevron-down"
            class="ml-auto text-xs text-muted transition-transform"
            :class="{ '-rotate-90': !filtersOpen }"
          />
        </button>
      </h2>
      <div
        v-show="filtersOpen"
        id="star-filters"
        class="grid gap-x-6 gap-y-4 border-t border-line p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3"
      >
        <div class="flex flex-col gap-2" role="group" aria-labelledby="star-rarity">
          <h3 id="star-rarity" class="text-sm font-semibold">Rarity</h3>
          <ChipFilter
            :options="STAR_QUALITIES"
            :picked="filters.qualities"
            :per-row="3"
            item="star-quality"
            :size="hasTouch ? 'lg' : 'md'"
            @toggle="(o) => toggle('qualities', o)"
            @clear="set({ qualities: [] })"
          >
            <template #default="{ option }"><ColorSwatch :color="QUALITY_COLORS[option].color" /></template>
          </ChipFilter>
        </div>
        <div class="flex flex-col gap-2" role="group" aria-labelledby="star-element">
          <h3 id="star-element" class="text-sm font-semibold">Element</h3>
          <ChipFilter
            :options="ELEMENTS"
            :picked="filters.elements"
            :per-row="3"
            item="star-element"
            :size="hasTouch ? 'lg' : 'md'"
            @toggle="(o) => toggle('elements', o)"
            @clear="set({ elements: [] })"
          >
            <template #default="{ option }"><ElementIcon :element="option" class="size-4" /></template>
          </ChipFilter>
        </div>
        <div class="flex flex-col gap-2">
          <h3 id="star-region" class="text-sm font-semibold">Region</h3>
          <MultiSelect
            id="star-region-menu"
            label="Region"
            :groups="[{ label: 'Regions', options: regionIds }]"
            :picked="filters.regions"
            :labels="regionNames"
            placeholder="All regions"
            noun="regions"
            :size="hasTouch ? 'lg' : 'md'"
            data-star-region
            @toggle="(o) => toggle('regions', o)"
            @clear="set({ regions: [] })"
            @set="(o) => set({ regions: o })"
          />
        </div>
        <div class="flex flex-col gap-2">
          <h3 id="star-status" class="text-sm font-semibold">Status</h3>
          <SegmentedControl
            v-model="status"
            :size="hasTouch ? 'lg' : 'md'"
            :options="STATUS"
            aria-labelledby="star-status"
            item="star-status"
          />
        </div>
        <div v-if="unreleased" class="flex flex-col gap-2">
          <h3 id="star-released" class="text-sm font-semibold">Not released yet</h3>
          <SegmentedControl
            v-model="releasedModel"
            :size="hasTouch ? 'lg' : 'md'"
            :options="RELEASED"
            aria-labelledby="star-released"
            item="star-released"
          />
        </div>
        <div class="flex flex-col gap-2">
          <h3 id="star-stats" class="text-sm font-semibold">Stats</h3>
          <MultiSelect
            id="star-stats-menu"
            label="Stats"
            :groups="statGroups"
            :picked="filters.stats"
            :presets="statPresets"
            :labels="statLabels"
            placeholder="All stats"
            noun="stats"
            :size="hasTouch ? 'lg' : 'md'"
            data-star-stat
            @toggle="(o) => toggle('stats', o)"
            @clear="set({ stats: [] })"
            @set="(o) => set({ stats: o })"
          />
        </div>
      </div>
    </section>
    <hr class="my-2 border-line" />
    <div class="flex items-center gap-2">
      <label class="relative block min-w-0 flex-1">
        <span class="sr-only">Search relics</span>
        <FaIcon icon="magnifying-glass" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted" />
        <input
          v-model="query"
          type="search"
          placeholder="Search by name, set, stat, relic series, region…"
          class="h-10 w-full rounded-ctl border border-line bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-faint focus:border-accent-rail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:h-11"
          data-star-search
        />
      </label>
      <BaseButton v-if="active" icon="rotate-left" class="h-10 shrink-0 pointer-coarse:h-11" data-star-reset @click="$emit('reset')">
        Reset filters
      </BaseButton>
    </div>
    <p v-if="unreleased" class="text-sm text-muted" data-unreleased-note>
      <template v-if="filters.released === 'all'">
        Showing {{ n(unreleased) }} relics your server hasn't released yet (Server progress), marked "Not released yet".
      </template>
      <template v-else>{{ n(unreleased) }} relics your server hasn't released yet (Server progress) are hidden.</template>
      <button
        type="button"
        class="ml-1 font-semibold text-ink underline underline-offset-2 hover:no-underline pointer-coarse:-my-3 pointer-coarse:inline-block pointer-coarse:py-3"
        data-unreleased-toggle
        @click="set({ released: filters.released === 'all' ? 'released' : 'all' })"
      >
        {{ filters.released === 'all' ? 'Hide them' : 'Show them' }}
      </button>
    </p>
  </div>
</template>
