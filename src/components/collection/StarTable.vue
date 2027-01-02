<script setup>
/**
 * The Collection Tracker's table: one page of relics (StarRow). Each column's header sorts by it: the first selection
 * sorts in its first direction (Stars: highest first), the next turns it round (aria-sort says which). On phones
 * (under 640px) the rows are cards, and a select with a direction button stands in for the headers.
 * Rows: Full (40px icons, two lines) or Condensed (20px icons, one line, more in the details), above the table, with
 * Columns beside it: which columns show besides Relic (checkboxes; remembered per browser, `star-columns-hidden`;
 * what a hidden one would say moves into the row's details).
 * Selecting: a checkbox column at the far left, always there (on phones, at each card's left), the header's one for
 * the whole page. Selecting any relic is bulk edit: while some are selected (`bulk`), the `bulk` slot (StarBulkBar)
 * takes the place of the Rows bar, at the same height, so the rows don't move; unselecting them all brings Rows back.
 * The page keeps the selection.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import StarRow from './StarRow.vue';
import NativeSelect from '../ui/NativeSelect.vue';
import SegmentedControl from '../ui/SegmentedControl.vue';
import CheckBox from '../ui/CheckBox.vue';
import BaseButton from '../ui/BaseButton.vue';
import DropdownMenu from '../ui/DropdownMenu.vue';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { useDragScroll } from '../../composables/useDragScroll.js';
import { BAR_H, CARD_CHECK, CHECK_CELL, CHECK_HIT } from './check.js';
import { hasTouch, mobile } from '../../composables/media.js';
import { FIRST_DIR, nextSort } from '../../core/collection/table.js';

const props = defineProps({
  rows: { type: Array, required: true },
  catalog: { type: Object, required: true },
  levels: { type: Object, required: true },
  selected: { type: Object, default: () => new Set() }, // Set of relic ids
  bulk: { type: Boolean, default: false }, // some are selected: bulk edit
});
const emit = defineEmits(['select', 'select-page']);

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

// Relic (its icon and name, the collect button) always shows; the Columns menu hides any of the rest.
const COLUMNS = [
  { key: 'name', label: 'Relic', hint: 'by name', fixed: true },
  { key: 'stars', label: 'Stars', hint: '' },
  { key: 'rarity', label: 'Rarity', hint: 'rarest first' },
  { key: 'stat', label: 'Stat', hint: 'by stat, then value' },
  { key: 'element', label: 'Element', hint: '' },
  { key: 'region', label: 'Region', hint: '' },
  { key: 'series', label: 'Relic series', hint: '' },
];
const OPTIONAL = COLUMNS.filter((c) => !c.fixed);
const hidden = usePersistentRef('star-columns-hidden', []);
const shown = computed(() => COLUMNS.filter((c) => c.fixed || !hidden.value.includes(c.key)));
const shownKeys = computed(() => new Set(shown.value.filter((c) => !c.fixed).map((c) => c.key)));
const toggleColumn = (key) =>
  (hidden.value = hidden.value.includes(key) ? hidden.value.filter((k) => k !== key) : [...hidden.value, key]);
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

// When the columns don't fit (narrower windows), the table is dragged sideways, as the Special Stat Summary's are
// (useDragScroll: mouse, finger, a trackpad's sideways swipe or shift+wheel), settling on a column's edge, with a fade
// on the side with more, and never a scrollbar. It overflows when the table is wider than the room for it.
const scroller = ref(null);
const overflow = ref(false);
const measure = () => {
  const s = scroller.value;
  overflow.value = !!s && s.firstElementChild.offsetWidth > s.clientWidth + 1;
};
const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
watch(
  scroller,
  (n, o) => {
    if (o) ro?.disconnect();
    if (n) [n, n.firstElementChild].forEach((e) => ro?.observe(e));
    measure();
  },
  { flush: 'post' },
);
onBeforeUnmount(() => ro?.disconnect());
const { atStart, atEnd, handlers } = useDragScroll(scroller, {
  active: overflow,
  cells: () => scroller.value.querySelectorAll('thead th'),
});

const pickKey = (key) => (sort.value = { key, dir: FIRST_DIR[key] });
const flip = () => (sort.value = { ...sort.value, dir: sort.value.dir === 'asc' ? 'desc' : 'asc' });
</script>

<template>
  <!-- select-none: a click and drag across rows (shift-selecting, picking stars) doesn't highlight their text. -->
  <div class="@container card overflow-clip select-none" data-star-table>
    <slot v-if="bulk" name="bulk" :page-all="pageAll" />
    <div v-else class="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2" :class="BAR_H">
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
      <DropdownMenu v-if="!mobile" id="star-columns-menu" label="Columns" placement="bottom-end" class="ml-auto">
        <template #trigger="{ open, toggle, attrs }">
          <BaseButton icon="table-columns" v-bind="attrs" class="h-9 pointer-coarse:h-11" :class="{ 'pressed border': open }" data-star-columns @click="toggle">
            Columns<span v-if="hidden.length" class="text-muted">· {{ hidden.length }} hidden</span>
            <FaIcon icon="chevron-down" class="text-[10px] transition-transform" :class="{ 'rotate-180': open }" aria-hidden="true" />
          </BaseButton>
        </template>
        <p class="mb-2 font-semibold text-ink">Show columns</p>
        <label v-for="c in OPTIONAL" :key="c.key" class="flex cursor-pointer items-center gap-2.5 rounded-xs px-2 py-1.5 hover:bg-raised pointer-coarse:min-h-11">
          <CheckBox :checked="!hidden.includes(c.key)" :data-column="c.key" @change="toggleColumn(c.key)" />{{ c.label }}
        </label>
      </DropdownMenu>
    </div>

    <template v-if="mobile">
      <div class="flex items-end gap-2 p-3">
        <span class="cursor-pointer" :class="CARD_CHECK" @click="emit('select-page', !pageAll)">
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
          v-for="(row, i) in rows"
          :key="row.id"
          card
          :striped="i % 2 === 1"
          :row="row"
          :catalog="catalog"
          :levels="levels"
          :condensed="density === 'condensed'"
          :open="open.has(row.id)"
          :selected="selected.has(row.id)"
          @toggle="toggle(row.id)"
          @select="(shift) => emit('select', row.id, shift)"
        />
      </ul>
    </template>

    <!-- Hidden overflow both ways, so no scrollbar ever shows (one axis scrolling makes the other scroll too, and a
         checkbox's hit area reaching past the last row would bring one in); dragged sideways when the columns don't
         fit. Relative, so the cells' absolutely placed parts are clipped with it, not stretching the page. -->
    <div
      v-else
      ref="scroller"
      class="relative overflow-hidden"
      :class="overflow && ['touch-pan-y', { 'fade-start': !atStart, 'fade-end': !atEnd }]"
      data-star-table-scroll
      v-on="handlers"
    >
      <table class="w-full border-collapse text-left">
        <thead class="bg-raised">
          <tr>
            <th scope="col" class="py-1" :class="CHECK_CELL">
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
              v-for="c in shown"
              :key="c.key"
              scope="col"
              :aria-sort="ariaSort(c.key)"
              class="py-1 pr-3"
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
            <th scope="col" class="w-12 py-1 pr-2"><span class="sr-only">Details</span></th>
          </tr>
        </thead>
        <tbody>
          <StarRow
            v-for="(row, i) in rows"
            :key="row.id"
            :striped="i % 2 === 1"
            :row="row"
            :catalog="catalog"
            :levels="levels"
            :condensed="density === 'condensed'"
              :open="open.has(row.id)"
            :selected="selected.has(row.id)"
            :columns="shownKeys"
            @toggle="toggle(row.id)"
            @select="(shift) => emit('select', row.id, shift)"
          />
        </tbody>
      </table>
    </div>

    <p v-if="!rows.length" class="border-t border-line p-6 text-center text-muted">No relics match. Try fewer filters or another search.</p>
  </div>
</template>
