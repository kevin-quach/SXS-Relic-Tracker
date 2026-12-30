<script setup>
/**
 * The Collection Tracker's table: one page of relics (StarRow). Each column's header sorts by it: the first selection
 * sorts in its first direction (Stars: highest first), the next turns it round (aria-sort says which). On phones
 * (under 640px) the rows are cards, and a select with a direction button stands in for the headers.
 * Rows: Full (40px icons, two lines) or Condensed (20px icons, one line, more in the details), above the table.
 * Bulk edit (beside Rows): a checkbox column at the far left (on phones, at each card's left), the header's one for the
 * whole page, and the `bulk` slot (StarBulkBar) under the bar. The page keeps the selection.
 */
import { computed, ref, watch } from 'vue';
import StarRow from './StarRow.vue';
import NativeSelect from '../ui/NativeSelect.vue';
import SegmentedControl from '../ui/SegmentedControl.vue';
import BaseButton from '../ui/BaseButton.vue';
import CheckBox from '../ui/CheckBox.vue';
import { CARD_CHECK, CHECK_CELL, CHECK_HIT } from './check.js';
import { hasTouch, mobile } from '../../composables/media.js';
import { FIRST_DIR, nextSort } from '../../core/collection/table.js';

const props = defineProps({
  rows: { type: Array, required: true },
  catalog: { type: Object, required: true },
  levels: { type: Object, required: true },
  selected: { type: Object, default: () => new Set() }, // Set of relic ids
});
const emit = defineEmits(['select', 'select-page']);
const bulk = defineModel('bulk', { type: Boolean, default: false });

// The header's checkbox: on when every relic on the page is selected, half when some are.
const pageCount = computed(() => props.rows.filter((r) => props.selected.has(r.id)).length);
const pageAll = computed(() => props.rows.length > 0 && pageCount.value === props.rows.length);
const pageSome = computed(() => pageCount.value > 0 && !pageAll.value);
const sort = defineModel('sort', { type: Object, required: true });
const density = defineModel('density', { type: String, required: true }); // 'full' | 'condensed'

const DENSITIES = [
  { key: 'full', label: 'Full', icon: 'list' },
  { key: 'condensed', label: 'Condensed', icon: 'bars' },
];

const COLUMNS = [
  { key: 'collected', label: 'Collected', hint: 'collected first', width: 'w-44' },
  { key: 'stat', label: 'Stat', hint: 'by stat, then value' },
  { key: 'stars', label: 'Stars', hint: '' },
  { key: 'element', label: 'Element', hint: '' },
  { key: 'region', label: 'Region', hint: '' },
  { key: 'series', label: 'Relic series', hint: '' },
];
const ariaSort = (key) => (sort.value.key === key ? (sort.value.dir === 'asc' ? 'ascending' : 'descending') : 'none');

// Rows whose details are open; a new page closes them.
const open = ref(new Set());
const toggle = (id) => {
  const next = new Set(open.value);
  next.has(id) ? next.delete(id) : next.add(id);
  open.value = next;
};
watch(
  () => props.rows,
  () => (open.value = new Set()),
);

const pickKey = (key) => (sort.value = { key, dir: FIRST_DIR[key] });
const flip = () => (sort.value = { ...sort.value, dir: sort.value.dir === 'asc' ? 'desc' : 'asc' });
</script>

<template>
  <div class="card overflow-clip" data-star-table>
    <div class="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
      <span id="star-density" class="text-sm font-medium">Rows</span>
      <div class="w-60">
        <SegmentedControl
          v-model="density"
          :options="DENSITIES"
          :size="hasTouch ? 'lg' : 'md'"
          aria-labelledby="star-density"
          item="star-density"
        />
      </div>
      <BaseButton
        icon="list-check"
        :pressed="bulk"
        class="ml-auto h-9 pointer-coarse:h-11"
        data-bulk-toggle
        @click="bulk = !bulk"
        >Bulk edit</BaseButton
      >
    </div>
    <slot v-if="bulk" name="bulk" :page-all="pageAll" />
    <template v-if="mobile">
      <div class="flex items-end gap-2 p-3">
        <span v-if="bulk" class="cursor-pointer" :class="CARD_CHECK" @click="emit('select-page', !pageAll)">
          <CheckBox
            size="lg"
            :checked="pageAll"
            :indeterminate="pageSome"
            aria-label="Select every relic on this page"
            data-select-page
          />
        </span>
        <label class="flex flex-1 flex-col gap-1 text-sm font-medium">
          Sort by
          <NativeSelect :model-value="sort.key" size="lg" data-star-sort @update:model-value="pickKey">
            <option v-for="c in COLUMNS" :key="c.key" :value="c.key">{{ c.label }}{{ c.hint ? ` (${c.hint})` : '' }}</option>
          </NativeSelect>
        </label>
        <button
          type="button"
          class="flex size-11 items-center justify-center rounded-ctl border border-line-strong text-ink"
          :aria-label="sort.dir === 'asc' ? 'Ascending (select for descending)' : 'Descending (select for ascending)'"
          data-star-sort-dir
          @click="flip"
        >
          <FaIcon :icon="sort.dir === 'asc' ? 'arrow-up' : 'arrow-down'" />
        </button>
      </div>
      <ul>
        <StarRow
          v-for="row in rows"
          :key="row.id"
          card
          :row="row"
          :catalog="catalog"
          :levels="levels"
          :condensed="density === 'condensed'"
          :open="open.has(row.id)"
          :selectable="bulk"
          :selected="selected.has(row.id)"
          @toggle="toggle(row.id)"
          @select="(shift) => emit('select', row.id, shift)"
        />
      </ul>
    </template>

    <table v-else class="w-full border-collapse text-left">
      <thead class="bg-raised">
        <tr>
          <th v-if="bulk" scope="col" class="py-1" :class="CHECK_CELL">
            <span class="cursor-pointer" :class="CHECK_HIT" @click="emit('select-page', !pageAll)">
              <CheckBox
                :checked="pageAll"
                :indeterminate="pageSome"
                aria-label="Select every relic on this page"
                data-select-page
              />
            </span>
          </th>
          <th
            v-for="c in COLUMNS"
            :key="c.key"
            scope="col"
            :aria-sort="ariaSort(c.key)"
            class="py-1 pr-3"
            :class="[c.width, !bulk && c.key === 'collected' && 'pl-3']"
          >
            <button
              type="button"
              class="eyebrow -mx-1 flex items-center gap-1.5 rounded-ctl px-1 py-1.5 hover:text-ink"
              :class="sort.key === c.key ? 'text-ink' : 'text-muted'"
              :title="c.hint ? `Sort ${c.hint}` : `Sort by ${c.label.toLowerCase()}`"
              :data-sort="c.key"
              @click="sort = nextSort(sort, c.key)"
            >
              {{ c.label }}
              <FaIcon
                :icon="sort.key !== c.key ? 'sort' : sort.dir === 'asc' ? 'arrow-up' : 'arrow-down'"
                class="text-[10px]"
                :class="{ 'opacity-40': sort.key !== c.key }"
              />
            </button>
          </th>
          <th scope="col" class="w-12 py-1 pr-3"><span class="sr-only">Details</span></th>
        </tr>
      </thead>
      <tbody>
        <StarRow
          v-for="row in rows"
          :key="row.id"
          :row="row"
          :catalog="catalog"
          :levels="levels"
          :condensed="density === 'condensed'"
          :open="open.has(row.id)"
          :selectable="bulk"
          :selected="selected.has(row.id)"
          @toggle="toggle(row.id)"
          @select="(shift) => emit('select', row.id, shift)"
        />
      </tbody>
    </table>

    <p v-if="!rows.length" class="border-t border-line p-6 text-center text-muted">No relics match. Try fewer filters or another search.</p>
  </div>
</template>
