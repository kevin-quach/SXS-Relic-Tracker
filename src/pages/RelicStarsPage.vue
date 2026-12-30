<script setup>
/**
 * Relic Star Tracker: every relic in the game in one table (catalog.json, loaded only here), with its stars. Your
 * levels set the values; search and filters narrow it; columns sort; 50 to a page. Stars are the same record as the
 * Special Stat Summary's (useStarView). Rows keep their place while you change stars or collect: the order and the
 * filters apply again when you change them, so a row doesn't jump or vanish under the pointer.
 */
import { computed, nextTick, ref, shallowRef, watch } from 'vue';
import PageHeader from '../components/layout/PageHeader.vue';
import StarControls from '../components/relic-stars/StarControls.vue';
import StarTable from '../components/relic-stars/StarTable.vue';
import StarPager from '../components/relic-stars/StarPager.vue';
import { useTrackerStore } from '../stores/tracker.js';
import { useStarView } from '../composables/useStarView.js';
import { usePersistentRef } from '../composables/usePersistentRef.js';
import { reducedMotion } from '../composables/media.js';
import { buildRows, filterRows, noFilters, pageOf, sortRows } from '../core/stars/table.js';
import { relicValue } from '../core/stars/value.js';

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
const season = usePersistentRef('star-season', 0);
const seasonLevel = usePersistentRef('star-season-level', 0);
const filters = usePersistentRef('star-filters', noFilters());
const sort = usePersistentRef('star-sort', { key: 'region', dir: 'asc' });
const pageSize = usePersistentRef('star-page-size', 50);
// Not saved.
const query = ref('');
const page = ref(1);

const levels = computed(() => ({ level: level.value, season: season.value || null, seasonLevel: season.value ? seasonLevel.value : 0 }));
const rows = computed(() => (catalog.value ? buildRows(catalog.value, store.data) : []));
const regions = computed(() => store.data.regions.map((r) => ({ id: r.id, name: r.name })));

// The shown rows in order, worked out when the rows, search, filters, sort or levels change, not when a relic's stars
// do (read inside the watch callback, so not tracked).
const ordered = shallowRef([]);
watch(
  [rows, query, filters, sort, levels],
  () => {
    const c = catalog.value;
    if (!c) return;
    const starsOf = (r) => (store.relicCollected(r.id) ? store.relicStar(r.id) : -1);
    const value = (r) => relicValue(c, r.relic, { ...levels.value, star: Math.max(0, starsOf(r)) })?.total ?? 0;
    ordered.value = sortRows(filterRows(rows.value, filters.value, query.value, store.relicCollected), sort.value, { value, stars: starsOf });
  },
  { immediate: true },
);
watch([query, filters, sort, pageSize], () => (page.value = 1));

const info = computed(() => pageOf(ordered.value, page.value, pageSize.value));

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
      eyebrow="Tracker"
      title="Relic Star Tracker"
      intro="Every relic in the game, with its stars. Select a relic's icon to collect it, or pick its stars. Stars are shared with the Relic Special Stat Summary."
    />
    <div class="wrap flex flex-col gap-4 pb-16">
      <p v-if="failed" class="card p-6 text-warn">The relic list couldn't be loaded. Reload the page to try again.</p>
      <p v-else-if="!catalog" class="card p-6 text-muted" aria-live="polite">Loading relics…</p>
      <template v-else>
        <StarControls
          v-model:level="level"
          v-model:season="season"
          v-model:season-level="seasonLevel"
          v-model:filters="filters"
          v-model:query="query"
          :catalog="catalog"
          :regions="regions"
          :shown="ordered.length"
          @reset="resetFilters"
        />
        <div ref="top" class="scroll-mt-20 flex flex-col gap-3">
          <StarTable v-model:sort="sort" :rows="info.rows" :catalog="catalog" :levels="levels" />
          <StarPager v-model:size="pageSize" :info="info" @page="goTo" />
        </div>
      </template>
    </div>
  </main>
</template>
