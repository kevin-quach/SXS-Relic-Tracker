<script setup>
/**
 * Box j of a cell (a relic series' row and stat), in the cards, the table and the stat details: the relic or set
 * bound to it (RelicTick), or a plain checkbox when none is (e.g. a box added in edit mode). Its label, for screen
 * readers, says what it is and where: "Ember Fang, Sylvan Relics, Mythic relic, Crit Rate 1 of 2".
 */
import { computed } from 'vue';
import TickBox from '../ui/TickBox.vue';
import RelicTick from './RelicTick.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { boxItem } from '../../data/index.js';
import { cellKey } from '../../core/model.js';

const props = defineProps({
  series: { type: Object, required: true },
  rowType: { type: Object, required: true },
  stat: { type: Object, required: true },
  j: { type: Number, required: true },
});
const store = useTrackerStore();

const key = computed(() => `${cellKey(props.series.id, props.rowType.key, props.stat.key)}-${props.j}`);
const item = computed(() => boxItem(store.data, props.series.id, props.rowType.key, props.stat.key, props.j));
const label = computed(() => {
  const n = store.count(props.series.id, props.rowType.key, props.stat.key);
  const name = item.value ? `${item.value.relic?.name ?? item.value.set.name}, ` : '';
  return `${name}${props.series.name}, ${props.rowType.fullName}, ${props.stat.label} ${props.j + 1} of ${n}`;
});
</script>

<template>
  <RelicTick v-if="item" :item="item" :row="rowType" :stat="stat" :tick-key="key" :label="label" />
  <TickBox v-else :model-value="store.isTicked(key)" :label="label" @update:model-value="store.setTick(key, $event)" />
</template>
