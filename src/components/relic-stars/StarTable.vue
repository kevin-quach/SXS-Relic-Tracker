<script setup>
/**
 * The Relic Star Tracker's table: one page of relics (StarRow). Each column's header sorts by it: the first selection
 * sorts in its first direction (Stars: highest first), the next turns it round (aria-sort says which). On phones
 * (under 640px) the rows are cards, and a select with a direction button stands in for the headers.
 */
import { ref, watch } from 'vue';
import StarRow from './StarRow.vue';
import NativeSelect from '../ui/NativeSelect.vue';
import { mobile } from '../../composables/media.js';
import { FIRST_DIR, nextSort } from '../../core/stars/table.js';

const props = defineProps({
  rows: { type: Array, required: true },
  catalog: { type: Object, required: true },
  levels: { type: Object, required: true },
});
const sort = defineModel('sort', { type: Object, required: true });

const COLUMNS = [
  { key: 'icon', label: 'Icon', hint: 'by rarity', width: 'w-[99px]' },
  { key: 'stat', label: 'Stat', hint: 'by stat, then value' },
  { key: 'stars', label: 'Stars', hint: '' },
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
    <template v-if="mobile">
      <div class="flex items-end gap-2 p-3">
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
          :open="open.has(row.id)"
          @toggle="toggle(row.id)"
        />
      </ul>
    </template>

    <table v-else class="w-full border-collapse text-left">
      <thead class="bg-raised">
        <tr>
          <th
            v-for="c in COLUMNS"
            :key="c.key"
            scope="col"
            :aria-sort="ariaSort(c.key)"
            class="py-1 pr-3 first:pl-3"
            :class="c.width"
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
          :open="open.has(row.id)"
          @toggle="toggle(row.id)"
        />
      </tbody>
    </table>

    <p v-if="!rows.length" class="border-t border-line p-6 text-center text-muted">No relics match. Try fewer filters or another search.</p>
  </div>
</template>
