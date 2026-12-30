<script setup>
/**
 * One relic in the Collection Tracker: a table row (or, on phones, a card) with its icon, which collects it or takes
 * it back (StarCollect), its effect at your levels (the 0★ value, then the green extra from its stars), its stars
 * (StarRating, as in the popover: picking a star collects it), its element, region and relic series, and a "+" that
 * opens its details underneath: a conditional relic's condition, its element stat, its set and NPC affinity.
 * Condensed: one line, a smaller icon and stars; its rarity and "Conditional" move into the details (on phones its
 * region, relic series and element too). A row's background lights up a little under the pointer.
 * Bulk edit (`selectable`): a checkbox first, which emits select with whether shift was held (a range, as in Gmail);
 * a selected row is tinted.
 */
import { computed } from 'vue';
import StarCollect from './StarCollect.vue';
import StarRating from '../relic-stats/StarRating.vue';
import ElementIcon from '../ui/ElementIcon.vue';
import CheckBox from '../ui/CheckBox.vue';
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
  selectable: { type: Boolean, default: false },
  selected: { type: Boolean, default: false },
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
const fmt = (prop, v) => formatValue(props.catalog, prop, v);
const effect = computed(() => value.value && `${props.row.statName} +${fmt(relic.value.prop, value.value.base)}`);
const extra = computed(() => (value.value ? value.value.total - value.value.base : 0));

const details = computed(() => {
  const r = relic.value;
  const out = [];
  if (props.condensed) {
    out.push({ label: 'Rarity', text: r.quality });
    if (props.card) {
      out.push({ label: 'Element', text: r.element });
      out.push({ label: 'From', text: `${props.row.region} · ${props.row.seriesName}` });
    }
  }
  if (r.task && value.value) {
    out.push({ label: 'Condition', text: conditionText(props.catalog, r, value.value.per) });
    const lv = props.levels.level + (props.levels.season ? props.levels.seasonLevel : 0);
    out.push({ label: 'Triggers', text: `${value.value.hits} / ${value.value.hits} at Lv ${lv}` });
  }
  if (r.elementProp) {
    const e = propValue(props.catalog, r, r.elementProp, at.value).v;
    const base = propValue(props.catalog, r, r.elementProp, { ...at.value, star: 0 }).v;
    out.push({ label: 'Element stat', text: `${propName(props.catalog, r.elementProp)} +${fmt(r.elementProp, base)}`, extra: e - base, prop: r.elementProp });
  }
  if (r.set) out.push({ label: 'Set', text: r.set });
  if (r.npc) out.push({ label: 'Affinity', text: `${r.npc}'s Affinity Bonus +${(props.catalog.npcRate[r.quality] ?? 0) / 100}%` });
  return out;
});
const detailsId = computed(() => `relic-details-${relic.value.id}`);
const cell = computed(() => (props.condensed ? 'py-0.5 pr-3' : 'py-1.5 pr-3'));
const expandBtn =
  'flex items-center justify-center rounded-ctl border border-line text-muted hover:border-muted hover:text-ink pointer-coarse:size-11';
</script>

<template>
  <template v-if="!card">
    <tr
      class="border-t border-line align-middle transition-colors"
      :class="{ 'bg-accent-wash': selected }"
      :data-star-row="relic.id"
    >
      <td v-if="selectable" :class="[cell, CHECK_CELL]">
        <span class="cursor-pointer" :class="CHECK_HIT" @click="$emit('select', $event.shiftKey)">
          <CheckBox
            :checked="selected"
            :aria-label="`Select ${relic.name}`"
            data-select
          />
        </span>
      </td>
      <td :class="[cell, selectable ? '' : 'pl-3']"><StarCollect :relic="relic" :condensed="condensed" /></td>
      <td :class="cell">
        <p v-if="condensed" class="truncate text-sm">
          <span class="font-semibold" :style="nameColor(relic.quality)">{{ relic.name }}</span>
          <template v-if="effect">
            <span class="text-muted"> · </span>{{ effect }}<span v-if="extra > 0" class="ml-1 font-mono font-semibold text-good">+{{ fmt(relic.prop, extra) }}</span>
          </template>
        </p>
        <template v-else>
          <p class="text-sm">
            <span class="font-semibold" :style="nameColor(relic.quality)">{{ relic.name }}</span>
            <span class="ml-1.5 text-xs text-muted">{{ relic.quality }}</span>
          </p>
          <p v-if="effect" class="text-sm">
            {{ effect }}<span v-if="extra > 0" class="ml-1.5 font-mono font-semibold text-good">+{{ fmt(relic.prop, extra) }}</span>
            <span v-if="relic.task" class="ml-2 rounded-xs border border-line px-1 py-px text-[11px] text-muted">Conditional</span>
          </p>
        </template>
      </td>
      <td :class="cell"><StarRating :tick-key="relic.id" :large="hasTouch" :small="condensed" class="w-fit" /></td>
      <td :class="cell" class="text-sm">
        <span class="flex items-center gap-1.5 whitespace-nowrap"><ElementIcon :element="relic.element" class="size-4" />{{ relic.element }}</span>
      </td>
      <td :class="cell" class="text-sm">{{ row.region }}</td>
      <td :class="cell" class="text-sm">
        {{ row.seriesName }}
        <span v-if="unreleased" :class="[LOCK_TAG, condensed ? 'ml-1.5' : 'mt-0.5 flex w-fit']" data-unreleased>
          <FaIcon icon="lock" class="text-[9px]" />Not released yet
        </span>
      </td>
      <td :class="cell" class="text-right">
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
    <tr v-if="open" :id="detailsId" class="bg-raised">
      <td v-if="selectable" />
      <td />
      <td colspan="6" class="py-2.5 pr-3">
        <dl class="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[max-content_1fr]">
          <template v-for="d in details" :key="d.label">
            <dt class="text-muted">{{ d.label }}</dt>
            <dd>
              {{ d.text }}<span v-if="d.extra > 0" class="ml-1.5 font-mono font-semibold text-good">+{{ fmt(d.prop, d.extra) }}</span>
            </dd>
          </template>
          <dd v-if="!details.length" class="text-muted">Nothing more to show.</dd>
        </dl>
      </td>
    </tr>
  </template>

  <li
    v-else
    class="flex flex-col border-t border-line px-3 transition-colors"
    :class="[condensed ? 'gap-1 py-1.5' : 'gap-2 py-2.5', { 'bg-accent-wash': selected }]"
    :data-star-row="relic.id"
  >
    <div class="flex items-center gap-2.5">
      <span v-if="selectable" class="cursor-pointer" :class="CARD_CHECK" @click="$emit('select', $event.shiftKey)">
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
          <template v-if="effect"><span class="text-muted"> · </span>{{ effect }}</template>
        </p>
        <template v-else>
          <p class="text-sm">
            <span class="font-semibold" :style="nameColor(relic.quality)">{{ relic.name }}</span>
            <span class="ml-1.5 text-xs text-muted">{{ relic.quality }}</span>
          </p>
          <p v-if="effect" class="text-sm">
            {{ effect }}<span v-if="extra > 0" class="ml-1.5 font-mono font-semibold text-good">+{{ fmt(relic.prop, extra) }}</span>
          </p>
          <p class="text-xs text-muted">
            <ElementIcon :element="relic.element" class="mr-1 inline-block size-3.5 align-[-3px]" />{{ relic.element }} · {{ row.region }} · {{ row.seriesName
            }}<template v-if="relic.task"> · Conditional</template>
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
    <dl v-if="open" :id="detailsId" class="grid grid-cols-[max-content_1fr] gap-x-3 gap-y-1 rounded-ctl bg-raised p-3 text-sm">
      <template v-for="d in details" :key="d.label">
        <dt class="text-muted">{{ d.label }}</dt>
        <dd>
          {{ d.text }}<span v-if="d.extra > 0" class="ml-1.5 font-mono font-semibold text-good">+{{ fmt(d.prop, d.extra) }}</span>
        </dd>
      </template>
      <dd v-if="!details.length" class="col-span-2 text-muted">Nothing more to show.</dd>
    </dl>
  </li>
</template>
