<script setup>
import { computed, nextTick } from 'vue';
import { collapse } from '../../composables/useCollapse.js';
import { useSeriesJump } from '../../composables/useSeriesJump.js';
import SeriesGroup from './SeriesGroup.vue';
import RegionHeading from './RegionHeading.vue';
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { regionsOf } from '../../data/index.js';
import { MAX_COUNT, regionKey } from '../../core/model.js';

const store = useTrackerStore();
const { scrollToCard } = useSeriesJump();

// A banner folds its region away or unfolds it (sliding, useCollapse). Unfolding also scrolls the region card in
// below the sticky totals, so what just opened is in view.
async function toggle(sec, banner) {
  const opening = sec.hidden;
  store.toggleRegionHidden(sec.region);
  if (!opening) return;
  await nextTick();
  scrollToCard(banner.closest('[data-region-card]'));
}

// Consecutive relic series of the same region(s) go in one region card: the banner is its header, and the relic
// series cards sit inside it on a slightly darker panel (padding --region-pad), so they read as that region's. The banner always shows (even with
// its relic series folded away by selecting it), unless none of its relic series has anything to
// show at all.
const sections = computed(() => {
  const out = [];
  for (const series of store.data.series) {
    const region = regionKey(series);
    if (out.at(-1)?.region !== region)
      out.push({ region, regions: regionsOf(store.data, series), hidden: store.isRegionHidden(region), any: false, groups: [] });
    const sec = out.at(-1);
    // A relic series can show when it has rows to show, or when it is switched off (so it can be switched
    // on again). It does show unless its region is folded away. With "Hide disabled" on, a switched-off
    // relic series shows only its header (name and switch), so it can be switched back on.
    const off = store.isExcluded(series.id);
    const rows = store.rowsToShow(series.id);
    if (!off && !rows.length) continue;
    sec.any = true;
    if (!sec.hidden) sec.groups.push({ series, rows: off && store.hideDisabled ? [] : rows });
  }
  return out.filter((sec) => sec.any).map((sec, i) => ({ ...sec, key: `${i}-${sec.region}` }));
});
</script>

<template>
  <div class="pb-24 dock:pb-12">
    <div
      v-if="store.editMode"
      role="status"
      class="mt-3 flex flex-wrap items-center gap-3 rounded-card border border-accent/40 bg-accent-wash px-4 py-3 text-sm text-accent"
    >
      <span class="flex-1">Editing box counts. Type how many boxes each cell should have (0–{{ MAX_COUNT }}).</span>
      <BaseButton variant="primary" @click="store.toggleEditMode()">Done</BaseButton>
    </div>
    <template v-for="sec in sections" :key="sec.key">
      <!-- overflow-clip (not hidden) rounds the banner's corners without breaking the sticky table headers inside. -->
      <section v-if="sec.regions.length" class="card mt-5 overflow-clip first:mt-4 sm:mt-8 sm:first:mt-5" data-region-card>
        <RegionHeading :regions="sec.regions" :hidden="sec.hidden" @toggle="(el) => toggle(sec, el)" />
        <Transition :css="false" @enter="collapse.enter" @leave="collapse.leave">
          <!-- The padding is on an inner box: the outer one slides from 0 height (padding would hold it open). -->
          <div v-if="sec.groups.length" class="border-t border-line bg-ground" data-region-body>
            <div class="space-y-2 p-(--region-pad) sm:space-y-3">
              <SeriesGroup v-for="g in sec.groups" :key="g.series.id" :series="g.series" :rows="g.rows" />
            </div>
          </div>
        </Transition>
      </section>
      <SeriesGroup v-for="g in sec.regions.length ? [] : sec.groups" :key="g.series.id" :series="g.series" :rows="g.rows" />
    </template>
  </div>
</template>
