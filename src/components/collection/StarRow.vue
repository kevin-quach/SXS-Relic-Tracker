<script setup>
/**
 * One relic in the Collection Tracker: a table row (or, on phones, a card). In the table: the Relic column, its icon
 * and name (cut short with …), which collects it or takes it back (StarCollect); then, as the Columns menu shows them
 * (`columns`), its stars (StarRating, as in the popover: picking a star collects it), its rarity, its stat (the
 * stat's name, then its 0★ value at your levels and the green extra from its stars), its element, region and relic
 * series; and a "+" that opens its details underneath: its full name, what hidden columns would say, a conditional
 * relic's condition, its element stat, its set and NPC affinity. Condensed: one line, a smaller icon and stars (on
 * phones its rarity, element, region and relic series move into the details).
 * A checkbox first (selecting is bulk edit), which emits select with whether shift was held (a range, as in Gmail);
 * a selected row is tinted, any other lights up a little under the pointer (`--color-row-hover`). No divider lines:
 * every other row has a subtle zebra stripe (`striped`, `--color-row-stripe`).
 */
import { computed } from 'vue';
import StarCollect from './StarCollect.vue';
import StarRating from '../relic-stats/StarRating.vue';
import ElementIcon from '../ui/ElementIcon.vue';
import CheckBox from '../ui/CheckBox.vue';
import ColorSwatch from '../ui/ColorSwatch.vue';
import { QUALITY_COLORS } from '../../data/index.js';
import { CARD_CHECK, CHECK_CELL, CHECK_HIT } from './check.js';
import { nameColor } from '../relic-stats/row-names.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { hasTouch } from '../../composables/media.js';
import { conditionText, formatValue, propName, propValue, relicValue } from '../../core/collection/value.js';

const props = defineProps({
  row: { type: Object, required: true },
  catalog: { type: Object, required: true },
  levels: { type: Object, required: true }, // { level, season, seasonLevel }
  card: { type: Boolean, default: false },
  condensed: { type: Boolean, default: false },
  open: { type: Boolean, default: false },
  selected: { type: Boolean, default: false },
  columns: { type: Object, default: () => new Set() }, // the table's columns shown (keys), besides Relic
  striped: { type: Boolean, default: false }, // every other row: the zebra stripe (rows have no divider lines)
});
defineEmits(['toggle', 'select']);
const store = useTrackerStore();

const relic = computed(() => props.row.relic);
// Not released on your server yet: its relic series isn't unlocked by Server progress (shown only when asked for).
const unreleased = computed(() => relic.value.series != null && store.isExcluded(relic.value.series));
const LOCK_TAG = 'inline-flex items-center gap-1 rounded-xs border border-line px-1 py-px text-[11px] whitespace-nowrap text-muted';
const star = computed(() => store.relicStar(relic.value.id));
const at = computed(() => ({ ...props.levels, star: star.value }));
const value = computed(() => relicValue(props.catalog, relic.value, at.value));
// Flat values abbreviated (188K, 1.88M), so long ones don't widen the table; percentages as they are.
const fmt = (prop, v) => formatValue(props.catalog, prop, v, { short: true });
// The full value, for a hover title on an abbreviated one ("188,213" for 188K); none where nothing was shortened.
const full = (prop, v) => {
  const f = formatValue(props.catalog, prop, v);
  return f === fmt(prop, v) ? undefined : f;
};
// A "+value" with its title: the extra from stars (green), after the base value.
const plus = (prop, v) => ({ text: `+${fmt(prop, v)}`, title: full(prop, v) && `+${full(prop, v)}` });
const effect = computed(() => value.value && `${props.row.statName} +${fmt(relic.value.prop, value.value.base)}`);
const effectFull = computed(() => {
  const f = value.value && full(relic.value.prop, value.value.base);
  return f && `${props.row.statName} +${f}`;
});
const extra = computed(() => (value.value ? value.value.total - value.value.base : 0));

const details = computed(() => {
  const r = relic.value;
  const out = [];
  // What isn't on show: on a condensed card its rarity, element and where it's from; in the table its full name (cut
  // short in the Relic column) and whatever hidden columns would say.
  const shows = (key) => (props.card ? !props.condensed : props.columns.has(key));
  if (!props.card) out.push({ label: 'Relic', text: r.name });
  if (!shows('rarity')) out.push({ label: 'Rarity', text: r.quality });
  if (!props.card && !shows('stat') && effect.value) out.push({ label: 'Stat', text: effect.value, title: effectFull.value, extra: extra.value, prop: r.prop });
  if (!shows('element')) out.push({ label: 'Element', text: r.element });
  if (!shows('region') || !shows('series')) out.push({ label: 'From', text: `${props.row.region} · ${props.row.seriesName}` });
  if (!props.card && !shows('series') && unreleased.value) out.push({ label: 'Released', text: 'Not released yet' });
  if (r.task && value.value) {
    const text = conditionText(props.catalog, r, value.value.per, { short: true });
    const long = conditionText(props.catalog, r, value.value.per);
    out.push({ label: 'Condition', text, title: long === text ? undefined : long });
    const lv = props.levels.level + (props.levels.season ? props.levels.seasonLevel : 0);
    out.push({ label: 'Triggers', text: `${value.value.hits} / ${value.value.hits} at Lv ${lv}` });
  }
  if (r.elementProp) {
    const e = propValue(props.catalog, r, r.elementProp, at.value).v;
    const base = propValue(props.catalog, r, r.elementProp, { ...at.value, star: 0 }).v;
    const name = propName(props.catalog, r.elementProp);
    const f = full(r.elementProp, base);
    out.push({
      label: 'Element stat',
      text: `${name} +${fmt(r.elementProp, base)}`,
      title: f && `${name} +${f}`,
      extra: e - base,
      prop: r.elementProp,
    });
  }
  if (r.set) out.push({ label: 'Set', text: r.set });
  if (r.npc) out.push({ label: 'Affinity', text: `${r.npc}'s Affinity Bonus +${(props.catalog.npcRate[r.quality] ?? 0) / 100}%` });
  return out;
});
const detailsId = computed(() => `relic-details-${relic.value.id}`);
const cell = computed(() => (props.condensed ? 'py-0.5 pr-3' : 'py-1.5 pr-3'));
// The Relic and Stars cells: 4px after them, not 12px, since the collect button and the stars have room inside them
// already; it leaves the collect button wide enough for a name and its check on one line, with every column fitting at
// 1280px beside the sidebar.
const cellTight = computed(() => (props.condensed ? 'py-0.5 pr-1' : 'py-1.5 pr-1'));
const expandBtn =
  'flex items-center justify-center rounded-ctl border border-line text-muted hover:border-muted hover:text-ink pointer-coarse:size-11';
</script>

<template>
  <template v-if="!card">
    <tr
      class="align-middle transition-colors"
      :class="selected ? 'bg-accent-wash' : [striped && 'bg-row-stripe', 'hover:bg-row-hover']"
      :data-star-row="relic.id"
    >
      <td :class="[cell, CHECK_CELL]">
        <span class="cursor-pointer" :class="CHECK_HIT" @click="$emit('select', $event.shiftKey)">
          <CheckBox
            :checked="selected"
            :aria-label="`Select ${relic.name}`"
            data-select
          />
        </span>
      </td>
      <td :class="cellTight"><StarCollect :relic="relic" :condensed="condensed" /></td>
      <td v-if="columns.has('stars')" :class="cellTight"><StarRating :tick-key="relic.id" :large="hasTouch" :small="condensed" class="w-fit" /></td>
      <td v-if="columns.has('rarity')" :class="cell" class="text-sm whitespace-nowrap">
        <span class="flex items-center gap-1.5"><ColorSwatch :color="QUALITY_COLORS[relic.quality].color" />{{ relic.quality }}</span>
      </td>
      <!-- The stat on its own: its name, then the 0★ value and the green extra from stars, in figures that line up. -->
      <td v-if="columns.has('stat')" :class="cell" class="text-sm" data-stat-cell>
        <template v-if="value">
          {{ row.statName }}
          <span class="whitespace-nowrap"
            ><span class="font-mono tabular-nums" :title="plus(relic.prop, value.base).title">{{ plus(relic.prop, value.base).text }}</span
            ><span v-if="extra > 0" class="ml-1 font-mono text-good tabular-nums" :title="plus(relic.prop, extra).title">{{
              plus(relic.prop, extra).text
            }}</span></span
          >
        </template>
        <span v-else class="text-faint">—</span>
      </td>
      <td v-if="columns.has('element')" :class="cell" class="text-sm">
        <span class="flex items-center gap-1.5 whitespace-nowrap"><ElementIcon :element="relic.element" class="size-4" />{{ relic.element }}</span>
      </td>
      <td v-if="columns.has('region')" :class="cell" class="text-sm">{{ row.region }}</td>
      <td v-if="columns.has('series')" :class="cell" class="text-sm">
        {{ row.seriesName }}
        <span v-if="unreleased" :class="[LOCK_TAG, condensed ? 'ml-1.5' : 'mt-0.5 flex w-fit']" data-unreleased>
          <FaIcon icon="lock" class="text-[9px]" />Not released yet
        </span>
      </td>
      <td :class="condensed ? 'py-0.5 pr-2' : 'py-1.5 pr-2'" class="text-right">
        <button
          type="button"
          :class="[expandBtn, condensed ? 'size-6 text-xs' : 'size-8']"
          :aria-expanded="String(open)"
          :aria-controls="detailsId"
          :aria-label="`Details: ${relic.name}`"
          data-expand
          @click="$emit('toggle')"
        >
          <FaIcon :icon="open ? 'minus' : 'plus'" />
        </button>
      </td>
    </tr>
    <tr v-if="open" :id="detailsId">
      <!-- One cell across the row (an inset shadow on the row itself doesn't draw), indented past the checkbox column
           (CHECK_CELL's 40px) so the details line up under the relic. -->
      <td :colspan="columns.size + 3" class="bg-raised py-2.5 pr-3 pl-10 inset-shadow-well">
        <dl class="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[max-content_1fr]">
          <template v-for="d in details" :key="d.label">
            <dt class="text-muted">{{ d.label }}</dt>
            <dd>
              <span :title="d.title">{{ d.text }}</span
              ><span v-if="d.extra > 0" class="ml-1.5 font-mono text-good" :title="plus(d.prop, d.extra).title">{{ plus(d.prop, d.extra).text }}</span>
            </dd>
          </template>
          <dd v-if="!details.length" class="text-muted">Nothing more to show.</dd>
        </dl>
      </td>
    </tr>
  </template>

  <li
    v-else
    class="flex flex-col px-3 transition-colors"
    :class="[condensed ? 'gap-1 py-1.5' : 'gap-2 py-2.5', selected ? 'bg-accent-wash' : [striped && 'bg-row-stripe', 'hover:bg-row-hover']]"
    :data-star-row="relic.id"
  >
    <div class="flex items-center gap-2.5">
      <span class="cursor-pointer" :class="CARD_CHECK" @click="$emit('select', $event.shiftKey)">
        <CheckBox
          size="lg"
          :checked="selected"
          :aria-label="`Select ${relic.name}`"
          data-select
        />
      </span>
      <StarCollect :relic="relic" :condensed="condensed" stacked />
      <div class="min-w-0 flex-1">
        <p v-if="condensed" class="truncate text-sm">
          <span v-if="unreleased" class="mr-1 text-muted" data-unreleased
            ><FaIcon icon="lock" class="text-[10px]" /><span class="sr-only">Not released yet: </span></span
          >
          <span class="font-semibold" :style="nameColor(relic.quality)">{{ relic.name }}</span>
          <template v-if="effect"><span class="text-muted"> · </span><span :title="effectFull">{{ effect }}</span></template>
        </p>
        <template v-else>
          <p class="text-sm">
            <span class="font-semibold" :style="nameColor(relic.quality)">{{ relic.name }}</span>
            <span class="ml-1.5 text-xs text-muted">{{ relic.quality }}</span>
          </p>
          <p v-if="effect" class="text-sm">
            <span :title="effectFull">{{ effect }}</span
            ><span v-if="extra > 0" class="ml-1.5 font-mono text-good" :title="plus(relic.prop, extra).title">{{ plus(relic.prop, extra).text }}</span>
          </p>
          <p class="text-xs text-muted">
            <ElementIcon :element="relic.element" class="mr-1 inline-block size-3.5 align-[-3px]" />{{ relic.element }} · {{ row.region }} · {{ row.seriesName }}
          </p>
          <span v-if="unreleased" :class="[LOCK_TAG, 'mt-1']" data-unreleased><FaIcon icon="lock" class="text-[9px]" />Not released yet</span>
        </template>
      </div>
      <button
        type="button"
        :class="[expandBtn, 'size-11 shrink-0']"
        :aria-expanded="String(open)"
        :aria-controls="detailsId"
        :aria-label="`Details: ${relic.name}`"
        data-expand
        @click="$emit('toggle')"
      >
        <FaIcon :icon="open ? 'minus' : 'plus'" />
      </button>
    </div>
    <StarRating :tick-key="relic.id" :large="hasTouch" :small="condensed" class="w-fit" />
    <dl v-if="open" :id="detailsId" class="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1 rounded-ctl bg-raised p-3 text-sm inset-shadow-well">
      <template v-for="d in details" :key="d.label">
        <dt class="text-muted">{{ d.label }}</dt>
        <dd>
          <span :title="d.title">{{ d.text }}</span
              ><span v-if="d.extra > 0" class="ml-1.5 font-mono text-good" :title="plus(d.prop, d.extra).title">{{ plus(d.prop, d.extra).text }}</span>
        </dd>
      </template>
      <dd v-if="!details.length" class="col-span-2 text-muted">Nothing more to show.</dd>
    </dl>
  </li>
</template>
