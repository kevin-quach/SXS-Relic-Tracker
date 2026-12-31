<script setup>
/**
 * Collection Tracker: every relic in the game in one table (catalog.json, loaded only here), with its stars. Your
 * levels set the values; search and filters narrow it; columns sort; 50 to a page. Stars are the same record as the
 * Special Stat Summary's (useStarView). Rows keep their place while you change stars or collect: the order and the
 * filters apply again when you change them, so a row doesn't jump or vanish under the pointer.
 */
import { computed, nextTick, ref, shallowRef, watch } from 'vue';
import PageHeader from '../components/layout/PageHeader.vue';
import CollectionSummary from '../components/collection/CollectionSummary.vue';
import StarLevels from '../components/collection/StarLevels.vue';
import StarControls from '../components/collection/StarControls.vue';
import StarTable from '../components/collection/StarTable.vue';
import StarPager from '../components/collection/StarPager.vue';
import StarBulkBar from '../components/collection/StarBulkBar.vue';
import { useTrackerStore } from '../stores/tracker.js';
import { useStarView } from '../composables/useStarView.js';
import { usePersistentRef } from '../composables/usePersistentRef.js';
import { reducedMotion } from '../composables/media.js';
import {
  FIRST_DIR,
  buildRows,
  cleanFilters,
  collectionSummary,
  filterRows,
  isReleased,
  noFilters,
  pageOf,
  selectRange,
  sortRows,
  statSummary,
} from '../core/collection/table.js';
import { maxStar } from '../core/model.js';
import { relicValue } from '../core/collection/value.js';

const store = useTrackerStore();
useStarView();

const catalog = shallowRef(null);
const failed = ref(false);
import('../data/catalog.json').then(
  (m) => (catalog.value = m.default),
  () => (failed.value = true),
);

// Per browser.
const level = usePersistentRef('star-level', 1);
const seasonLevel = usePersistentRef('star-season-level', 0);
const filters = usePersistentRef('star-filters', noFilters());
filters.value = cleanFilters(filters.value); // saved by an earlier version: made to fit
const sort = usePersistentRef('star-sort', { key: 'region', dir: 'asc' });
if (!(sort.value.key in FIRST_DIR)) sort.value = { key: 'region', dir: 'asc' }; // a column that's gone
const pageSize = usePersistentRef('star-page-size', 50);
const density = usePersistentRef('star-density', 'full'); // Rows: 'full' or 'condensed'
// Not saved.
const query = ref('');
const page = ref(1);

// The season comes from Server progress (shared with the Special Stat Summary): the latest region unlocked gives its
// season number (Aqualis is Season 1), and the wiki's seasons are in that order. Null at the start regions.
const season = computed(() => {
  const n = Math.max(
    0,
    ...store.data.regions.map((r) => store.regionStatus(r.id)).map((st) => (st.on ? (st.season ?? 0) : 0)),
  );
  const s = catalog.value?.seasons[n - 1];
  return s ? { ...s, number: n } : null;
});
const levels = computed(() => ({
  level: level.value,
  season: season.value?.id ?? null,
  seasonLevel: season.value ? Math.min(seasonLevel.value, season.value.max) : 0,
}));
const rows = computed(() => (catalog.value ? buildRows(catalog.value, store.data) : []));
// Only the relic series the server has unlocked (Server progress, shared with the Special Stat Summary).
const released = (seriesId) => !store.isExcluded(seriesId);
const summary = computed(() => collectionSummary(rows.value, store.relicCollected, released, store.relicStar));
// The stats collected relics give at Your levels (the summary's By stats).
const stats = computed(() =>
  catalog.value
    ? statSummary(rows.value, catalog.value, levels.value, store.relicCollected, store.relicStar, released)
    : null,
);
// How many relics the server hasn't released yet (hidden unless the Released filter says All).
const unreleased = computed(() => rows.value.filter((r) => !isReleased(r, released)).length);
const regions = computed(() => store.data.regions.map((r) => ({ id: r.id, name: r.name })));

// The shown rows in order, worked out when the rows, search, filters, sort or levels change, not when a relic's stars
// do (read inside the watch callback, so not tracked).
const ordered = shallowRef([]);
watch(
  [rows, query, filters, sort, levels, () => store.state.x],
  () => {
    const c = catalog.value;
    if (!c) return;
    const starsOf = (r) => (store.relicCollected(r.id) ? store.relicStar(r.id) : -1);
    const value = (r) => relicValue(c, r.relic, { ...levels.value, star: Math.max(0, starsOf(r)) })?.total ?? 0;
    ordered.value = sortRows(
      filterRows(rows.value, filters.value, query.value, store.relicCollected, released),
      sort.value,
      { value, stars: starsOf },
    );
  },
  { immediate: true },
);
watch([query, filters, sort, pageSize], () => (page.value = 1));

const info = computed(() => pageOf(ordered.value, page.value, pageSize.value));

// ── Bulk edit: the relics selected (ids), across pages, as in Gmail. Shift selects a range from the last one
// selected (anchor) in the order shown. Only what the search and filters show stays selected. Selecting any is bulk
// edit (its bar shows); unselecting them all ends it.
const selected = ref(new Set());
const anchor = ref(null);
const shownIds = computed(() => ordered.value.map((r) => r.id));
function select(id, shift) {
  selected.value = selectRange(selected.value, shownIds.value, anchor.value, id, { shift });
  anchor.value = id;
}
function selectPage(on) {
  const next = new Set(selected.value);
  for (const r of info.value.rows) on ? next.add(r.id) : next.delete(r.id);
  selected.value = next;
}
const clearSelection = () => {
  selected.value = new Set();
  anchor.value = null;
};
watch(shownIds, (ids) => {
  const keep = new Set(ids);
  if ([...selected.value].some((id) => !keep.has(id)))
    selected.value = new Set([...selected.value].filter((id) => keep.has(id)));
});
const bulkDo = (change) => store.bulkRelics([...selected.value], change);

const top = ref(null);
async function goTo(p) {
  page.value = p;
  await nextTick();
  top.value?.scrollIntoView({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
}
function resetFilters() {
  filters.value = noFilters();
  query.value = '';
}
</script>

<template>
  <main>
    <PageHeader
      eyebrow="Relic"
      title="Collection Tracker"
      intro="Every relic in the game, with its stars. Select Uncollected beside a relic to collect it, or pick its stars. Stars are shared with the Special Stat Summary."
    />
    <div class="wrap flex flex-col gap-4 pb-16">
      <p v-if="failed" class="card p-6 text-warn">The relic list couldn't be loaded. Reload the page to try again.</p>
      <p v-else-if="!catalog" class="card p-6 text-muted" aria-live="polite">Loading relics…</p>
      <template v-else>
        <StarLevels v-model:level="level" v-model:season-level="seasonLevel" :catalog="catalog" :season="season" />
        <hr class="my-2 border-line" />
        <CollectionSummary :summary="summary" :stats="stats" :catalog="catalog" />
        <StarControls
          v-model:filters="filters"
          v-model:query="query"
          :catalog="catalog"
          :regions="regions"
          :shown="ordered.length"
          :unreleased="unreleased"
          @reset="resetFilters"
        />
        <div ref="top" class="scroll-mt-20 flex flex-col gap-3">
          <StarPager v-if="info.pages > 1" v-model:size="pageSize" :info="info" place="top" @page="goTo" />
          <StarTable
            v-model:sort="sort"
            v-model:density="density"
            :bulk="selected.size > 0"
            :rows="info.rows"
            :catalog="catalog"
            :levels="levels"
            :selected="selected"
            @select="select"
            @select-page="selectPage"
          >
            <template #bulk="{ pageAll }">
              <StarBulkBar
                :count="selected.size"
                :shown="ordered.length"
                :page-all="pageAll"
                :max="maxStar(store.data)"
                @collect="bulkDo({ on: true })"
                @take-back="bulkDo({ on: false })"
                @star="(n) => bulkDo({ on: true, star: n })"
                @clear="clearSelection"
                @select-all="selected = new Set(shownIds)"
              />
            </template>
          </StarTable>
          <StarPager v-model:size="pageSize" :info="info" @page="goTo" />
        </div>
      </template>
    </div>
  </main>
</template>
