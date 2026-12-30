<script setup>
/**
 * The Relic Star Tracker's controls, above its table: Your levels (relic level, season and season level, which the
 * values follow) and Find (search, filters, how many relics show, Reset filters). The page keeps the state.
 */
import { computed } from 'vue';
import NumberInput from '../ui/NumberInput.vue';
import NativeSelect from '../ui/NativeSelect.vue';
import ChipFilter from '../ui/ChipFilter.vue';
import SegmentedControl from '../ui/SegmentedControl.vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import ElementIcon from '../ui/ElementIcon.vue';
import BaseButton from '../ui/BaseButton.vue';
import { ELEMENTS, QUALITY_COLORS } from '../../data/index.js';
import { OTHER, OTHER_ID, STAR_QUALITIES, STAT_GROUPS, filterCount, statGroup } from '../../core/stars/table.js';
import { hasTouch } from '../../composables/media.js';
import { propName } from '../../core/stars/value.js';

const props = defineProps({
  catalog: { type: Object, required: true },
  regions: { type: Array, required: true }, // [{ id, name }] in page order
  shown: { type: Number, required: true },
});
const level = defineModel('level', { type: Number, required: true });
const season = defineModel('season', { type: Number, required: true }); // 0: none
const seasonLevel = defineModel('seasonLevel', { type: Number, required: true });
const filters = defineModel('filters', { type: Object, required: true });
const query = defineModel('query', { type: String, required: true });
defineEmits(['reset']);

const seasonMax = computed(() => props.catalog.seasons.find((s) => s.id === season.value)?.max ?? 0);
const clamp = (raw, lo, hi) => Math.min(hi, Math.max(lo, Math.floor(+raw) || lo));
const setLevel = (raw) => (level.value = clamp(raw, 1, props.catalog.maxLevel));
const setSeasonLevel = (raw) => (seasonLevel.value = clamp(raw, 0, seasonMax.value));
const seasonModel = computed({
  get: () => String(season.value),
  set: (v) => {
    season.value = +v;
    seasonLevel.value = Math.min(seasonLevel.value, seasonMax.value);
  },
});

// Every effect stat, by group, each by name ("ATK" is both flat and %: the group tells them apart).
const statOptions = computed(() => {
  const used = [...new Set(props.catalog.relics.map((r) => r.prop).filter(Boolean))];
  return STAT_GROUPS.map((g) => ({
    ...g,
    options: used
      .filter((p) => statGroup(p) === g.key)
      .map((p) => ({ prop: p, name: propName(props.catalog, p) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((g) => g.options.length);
});

const set = (patch) => (filters.value = { ...filters.value, ...patch });
const toggle = (key, option) => {
  const list = filters.value[key];
  set({ [key]: list.includes(option) ? list.filter((o) => o !== option) : [...list, option] });
};
const stat = computed({ get: () => filters.value.stat, set: (v) => set({ stat: v }) });
const status = computed({ get: () => filters.value.status, set: (v) => set({ status: v }) });
const type = computed({ get: () => filters.value.type, set: (v) => set({ type: v }) });
const regionIds = computed(() => [...props.regions.map((r) => r.id), OTHER_ID]);
const regionNames = computed(() => ({ ...Object.fromEntries(props.regions.map((r) => [r.id, r.name])), [OTHER_ID]: OTHER }));
const active = computed(() => filterCount(filters.value) > 0 || query.value.trim() !== '');

const STATUS = [
  { key: 'all', label: 'All' },
  { key: 'collected', label: 'Collected' },
  { key: 'missing', label: 'Missing' },
];
const TYPES = [
  { key: 'all', label: 'All' },
  { key: 'plain', label: 'Plain' },
  { key: 'conditional', label: 'Conditional' },
];
const total = computed(() => props.catalog.relics.length.toLocaleString('en-US'));
</script>

<template>
  <section class="card flex flex-col gap-6 p-4 sm:p-6" aria-label="Levels and filters">
    <div class="flex flex-col gap-3">
      <h2 class="eyebrow">Your levels</h2>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-[8rem_minmax(0,16rem)_8rem]">
        <label class="flex flex-col gap-1 text-sm font-medium">
          Relic level
          <NumberInput
            :value="level"
            :min="1"
            :max="catalog.maxLevel"
            class="h-9 pointer-coarse:h-11"
            data-relic-level
            @commit="setLevel"
          />
        </label>
        <label class="col-span-2 flex flex-col gap-1 text-sm font-medium max-sm:order-first sm:col-span-1">
          Season
          <NativeSelect v-model="seasonModel" :size="hasTouch ? 'lg' : 'md'" data-season>
            <option value="0">None</option>
            <option v-for="s in catalog.seasons" :key="s.id" :value="String(s.id)">{{ s.name }}</option>
          </NativeSelect>
        </label>
        <label class="flex flex-col gap-1 text-sm font-medium" :class="{ 'text-muted': !season }">
          Season level
          <NumberInput
            :value="season ? seasonLevel : 0"
            :min="0"
            :max="seasonMax"
            :disabled="!season"
            class="h-9 disabled:opacity-50 pointer-coarse:h-11"
            data-season-level
            @commit="setSeasonLevel"
          />
        </label>
      </div>
      <p class="text-sm text-muted">
        Levels past your promotion's cap are season levels (up to {{ seasonMax || 18 }}). Conditional relics are counted
        with their condition maxed out: every trigger up to the limit at your level.
      </p>
    </div>

    <div class="flex flex-col gap-4 border-t border-line pt-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="eyebrow">Find</h2>
        <p class="font-mono text-sm text-muted" aria-live="polite" data-star-count>
          {{ shown.toLocaleString('en-US') }} / {{ total }} relics
        </p>
      </div>
      <label class="relative block">
        <span class="sr-only">Search relics</span>
        <FaIcon icon="magnifying-glass" class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted" />
        <input
          v-model="query"
          type="search"
          placeholder="Search by name, set, stat, relic series, region…"
          class="h-10 w-full rounded-ctl border border-line-strong bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent pointer-coarse:h-11"
          data-star-search
        />
      </label>

      <div class="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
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
        <div class="flex flex-col gap-2" role="group" aria-labelledby="star-region">
          <h3 id="star-region" class="text-sm font-semibold">Region</h3>
          <ChipFilter
            :options="regionIds"
            :labels="regionNames"
            :picked="filters.regions"
            :per-row="2"
            item="star-region"
            :size="hasTouch ? 'lg' : 'md'"
            @toggle="(o) => toggle('regions', o)"
            @clear="set({ regions: [] })"
          />
        </div>
        <div class="flex flex-col gap-2">
          <h3 id="star-stat" class="text-sm font-semibold">Stat</h3>
          <NativeSelect v-model="stat" aria-labelledby="star-stat" :size="hasTouch ? 'lg' : 'md'" data-star-stat>
            <option value="">All stats</option>
            <optgroup v-for="g in statOptions" :key="g.key" :label="g.label">
              <option v-for="o in g.options" :key="o.prop" :value="o.prop">{{ o.name }}</option>
            </optgroup>
          </NativeSelect>
        </div>
        <div class="flex flex-col gap-2">
          <h3 id="star-status" class="text-sm font-semibold">Status</h3>
          <SegmentedControl v-model="status" :size="hasTouch ? 'lg' : 'md'" :options="STATUS" aria-labelledby="star-status" item="star-status" />
        </div>
        <div class="flex flex-col gap-2">
          <h3 id="star-type" class="text-sm font-semibold">Type</h3>
          <SegmentedControl v-model="type" :size="hasTouch ? 'lg' : 'md'" :options="TYPES" aria-labelledby="star-type" item="star-type" />
        </div>
      </div>
      <div v-if="active">
        <BaseButton icon="rotate-left" data-star-reset @click="$emit('reset')">Reset filters</BaseButton>
      </div>
    </div>
  </section>
</template>
