<script setup>
/**
 * One relic in the Relic Star Tracker: a table row (or, on phones, a card) with its icon, which collects it or takes
 * it back (greyed out until collected), its effect at your levels (the 0★ value, then the green extra from its stars),
 * its stars (StarRating, as in the popover: picking a star collects it), its region and relic series, and a "+" that
 * opens its details underneath: a conditional relic's condition, its element stat, its set and NPC affinity.
 */
import { computed } from 'vue';
import RelicImage from '../relic-stats/RelicImage.vue';
import StarRating from '../relic-stats/StarRating.vue';
import { nameColor } from '../relic-stats/row-names.js';
import { qualityGlow } from '../../data/index.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { hasTouch } from '../../composables/media.js';
import { conditionText, formatValue, propName, propValue, relicValue } from '../../core/stars/value.js';

const props = defineProps({
  row: { type: Object, required: true },
  catalog: { type: Object, required: true },
  levels: { type: Object, required: true }, // { level, season, seasonLevel }
  card: { type: Boolean, default: false },
  open: { type: Boolean, default: false },
});
defineEmits(['toggle']);
const store = useTrackerStore();

const relic = computed(() => props.row.relic);
const collected = computed(() => store.relicCollected(relic.value.id));
const star = computed(() => store.relicStar(relic.value.id));
const at = computed(() => ({ ...props.levels, star: star.value }));
const value = computed(() => relicValue(props.catalog, relic.value, at.value));
const fmt = (prop, v) => formatValue(props.catalog, prop, v);
const effect = computed(() => value.value && `${props.row.statName} +${fmt(relic.value.prop, value.value.base)}`);
const extra = computed(() => (value.value ? value.value.total - value.value.base : 0));

const details = computed(() => {
  const r = relic.value;
  const out = [];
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
</script>

<template>
  <template v-if="!card">
    <tr class="border-t border-line align-middle" :data-star-row="relic.id">
      <td class="py-2 pr-3 pl-3">
        <button
          type="button"
          class="relative flex size-[75px] items-center justify-center rounded-ctl transition hover:bg-raised"
          :aria-pressed="String(collected)"
          :aria-label="`Collected: ${relic.name}`"
          :title="collected ? 'Collected (select to take back)' : 'Not collected (select to collect)'"
          data-collect
          @click="store.setRelicCollected(relic.id, !collected)"
        >
          <span
            class="pointer-events-none absolute inset-0 rounded-ctl transition"
            :class="collected ? 'opacity-100' : 'opacity-30 grayscale'"
            :style="{ background: qualityGlow(relic.quality) }"
            aria-hidden="true"
          />
          <RelicImage v-if="!relic.noImage" :id="relic.id" loading="lazy" class="relative size-full p-1 transition" :class="{ 'opacity-45 grayscale': !collected }" />
          <span v-else class="relative text-xs text-faint">No icon</span>
        </button>
      </td>
      <td class="py-2 pr-3">
        <p class="font-semibold" :style="nameColor(relic.quality)">{{ relic.name }}</p>
        <p class="text-xs text-muted">{{ relic.quality }} · {{ relic.element }}</p>
        <p v-if="effect" class="mt-1 text-sm">
          <span>{{ effect }}</span>
          <span v-if="extra > 0" class="ml-1.5 font-mono text-sm font-semibold text-good">+{{ fmt(relic.prop, extra) }}</span>
          <span v-if="relic.task" class="ml-2 rounded-xs border border-line px-1 py-px text-[11px] text-muted">Conditional</span>
        </p>
      </td>
      <td class="py-2 pr-3"><StarRating :tick-key="relic.id" :large="hasTouch" /></td>
      <td class="py-2 pr-3 text-sm">{{ row.region }}</td>
      <td class="py-2 pr-3 text-sm">{{ row.seriesName }}</td>
      <td class="py-2 pr-3 text-right">
        <button
          type="button"
          class="flex size-9 items-center justify-center rounded-ctl border border-line text-muted hover:border-muted hover:text-ink pointer-coarse:size-11"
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
      <td />
      <td colspan="5" class="py-3 pr-3">
        <dl class="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[max-content_1fr]">
          <template v-for="d in details" :key="d.label">
            <dt class="text-muted">{{ d.label }}</dt>
            <dd>
              {{ d.text }}<span v-if="d.extra > 0" class="ml-1.5 font-mono font-semibold text-good">+{{ fmt(d.prop, d.extra) }}</span>
            </dd>
          </template>
          <template v-if="!details.length"><dd class="text-muted">Nothing more to show.</dd></template>
        </dl>
      </td>
    </tr>
  </template>

  <li v-else class="flex flex-col gap-2 border-t border-line px-3 py-3" :data-star-row="relic.id">
    <div class="flex gap-3">
      <button
        type="button"
        class="relative flex size-[75px] shrink-0 items-center justify-center rounded-ctl"
        :aria-pressed="String(collected)"
        :aria-label="`Collected: ${relic.name}`"
        data-collect
        @click="store.setRelicCollected(relic.id, !collected)"
      >
        <span
          class="pointer-events-none absolute inset-0 rounded-ctl transition"
          :class="collected ? 'opacity-100' : 'opacity-30 grayscale'"
          :style="{ background: qualityGlow(relic.quality) }"
          aria-hidden="true"
        />
        <RelicImage v-if="!relic.noImage" :id="relic.id" loading="lazy" class="relative size-full p-1" :class="{ 'opacity-45 grayscale': !collected }" />
      </button>
      <div class="min-w-0 flex-1">
        <p class="font-semibold" :style="nameColor(relic.quality)">{{ relic.name }}</p>
        <p v-if="effect" class="text-sm">
          {{ effect }}<span v-if="extra > 0" class="ml-1.5 font-mono font-semibold text-good">+{{ fmt(relic.prop, extra) }}</span>
        </p>
        <p class="text-xs text-muted">
          {{ row.region }} · {{ row.seriesName }}<template v-if="relic.task"> · Conditional</template>
        </p>
      </div>
      <button
        type="button"
        class="flex size-11 shrink-0 items-center justify-center rounded-ctl border border-line text-muted"
        :aria-expanded="String(open)"
        :aria-controls="detailsId"
        :aria-label="`Details: ${relic.name}`"
        data-expand
        @click="$emit('toggle')"
      >
        <FaIcon :icon="open ? 'minus' : 'plus'" />
      </button>
    </div>
    <StarRating :tick-key="relic.id" large />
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
