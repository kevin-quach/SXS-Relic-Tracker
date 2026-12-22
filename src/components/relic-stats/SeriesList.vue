<script setup>
import { computed } from "vue";
import { collapse } from "../../composables/useCollapse.js";
import SeriesGroup from "./SeriesGroup.vue";
import RegionHeading from "./RegionHeading.vue";
import BaseButton from "../ui/BaseButton.vue";
import { useTrackerStore } from "../../stores/tracker.js";
import { regionsOf } from "../../data/index.js";
import { MAX_COUNT, regionKey } from "../../core/model.js";

const store = useTrackerStore();

// A banner folds its region away or unfolds it (sliding, useCollapse). The page doesn't scroll: what's below just
// moves with the region's height.
const toggle = (sec) => store.toggleRegionHidden(sec.region);

// Consecutive relic series of the same region(s) go in one region card: the banner is its header, and the relic
// series cards sit inside it on a slightly darker panel (padding --region-pad), so they read as that region's. The banner always shows (even with
// its relic series folded away by selecting it), unless none of its relic series has anything to
// show at all. Regions the server hasn't reached yet (Server progress) come last, under a dashed line across the page
// with "Not yet unlocked" in its middle; the page below it is slightly darker (--color-locked), so it marks where the
// server's progress ends. Nothing there is a button, so a stray press on it does nothing.
const sections = computed(() => {
  const out = [];
  for (const series of store.data.series) {
    const region = regionKey(series);
    if (out.at(-1)?.region !== region)
      out.push({
        region,
        regions: regionsOf(store.data, series),
        hidden: store.isRegionHidden(region),
        any: false,
        groups: [],
      });
    const sec = out.at(-1);
    // A relic series can show when it has rows to show, or when it is switched off (so it can be switched
    // on again). It does show unless its region is folded away; folded itself (SeriesGroup), only its header shows.
    const off = store.isExcluded(series.id);
    const rows = store.rowsToShow(series.id);
    if (!off && !rows.length) continue;
    sec.any = true;
    if (!sec.hidden) sec.groups.push({ series, rows });
  }
  const shown = out
    .filter((sec) => sec.any)
    .map((sec, i) => ({
      ...sec,
      key: `${i}-${sec.region}`,
      locked: !!sec.regions.length && !store.isRegionUnlocked(sec.region),
    }));
  // Stable: on the unlock line the unlocked ones already come first; switched by hand (Custom) they may not.
  return [
    ...shown.filter((sec) => !sec.locked),
    ...shown.filter((sec) => sec.locked),
  ];
});
// One flat list, the "Not yet unlocked" line an item in it before the first locked region, so a region never
// changes parent when it's unlocked or locked: Vue moves it instead of rebuilding it, so its banner slides open or shut.
const items = computed(() => {
  const out = [];
  sections.value.forEach((sec, i) => {
    const prev = sections.value[i - 1];
    if (sec.locked && !prev?.locked) out.push({ key: "locked-divider", divider: true });
    out.push({ ...sec, firstLocked: sec.locked && !prev?.locked, last: i === sections.value.length - 1 });
  });
  return out;
});
const anyLocked = computed(() => sections.value.some((sec) => sec.locked));
// Across the whole page beside the sidebar (--page-inset: its width from lg, else 0), scrollbar included (body clips
// the overflow): margins out to the edges, padding back in.
const BLEED = "mx-[calc(50%-(100vw-var(--page-inset))/2)] px-[calc((100vw-var(--page-inset))/2-50%)]";
// Where the bottom padding goes: under the locked regions when there are some, so their tint reaches the footer.
// Room for the quick toolbar at the bottom.
const END_PAD = "pb-24";
// Each region's space above it: padding (not margin) on its item, so the locked ones' tint has no gaps.
const GAP = "pt-5 sm:pt-8";
const FIRST_GAP = "pt-4 sm:pt-5";
const DIVIDER = [
  "mt-6 flex items-center gap-3 bg-[linear-gradient(transparent_50%,var(--color-locked)_50%)] sm:mt-10",
  BLEED,
];
const itemClass = (it) => [
  it.firstLocked || it === items.value[0] ? FIRST_GAP : GAP,
  it.locked && [BLEED, "bg-locked"],
  it.locked && it.last && END_PAD,
];
</script>

<template>
  <div :class="{ [END_PAD]: !anyLocked }">
    <div
      v-if="store.editMode"
      role="status"
      class="mt-3 flex flex-wrap items-center gap-3 rounded-card border border-accent/40 bg-accent-wash px-4 py-3 text-sm text-accent"
    >
      <span class="flex-1"
        >Editing box counts. Type how many boxes each cell should have (0–{{
          MAX_COUNT
        }}).</span
      >
      <BaseButton variant="primary" @click="store.toggleEditMode()"
        >Done</BaseButton
      >
    </div>
    <div>
      <!-- One element per item: the line, or a region (its banner and relic series). -->
      <div
        v-for="it in items"
        :key="it.key"
        :class="it.divider ? DIVIDER : itemClass(it)"
        :data-locked-divider="it.divider || undefined"
        :data-locked-region="it.locked || undefined"
        :data-region="it.divider ? undefined : it.region"
      >
        <!-- The line: its lower half already in the locked tint, so the text sits on the edge between the two. -->
        <template v-if="it.divider">
          <span class="flex-1 border-t border-dashed border-line-strong" aria-hidden="true" />
          <span class="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
            <FaIcon icon="lock" class="text-[11px]" aria-hidden="true" />Not yet unlocked
          </span>
          <span class="flex-1 border-t border-dashed border-line-strong" aria-hidden="true" />
        </template>
        <!-- overflow-clip (not hidden) rounds the banner's corners without breaking the sticky table headers inside. -->
        <section v-else-if="it.regions.length" class="card overflow-clip" data-region-card>
          <RegionHeading :regions="it.regions" :hidden="it.hidden" @toggle="toggle(it)" />
          <Transition :css="false" @enter="collapse.enter" @leave="collapse.leave">
            <!-- The padding is on an inner box: the outer one slides from 0 height (padding would hold it open). -->
            <div v-if="it.groups.length" class="border-t border-line bg-ground" data-region-body>
              <div class="space-y-2 p-(--region-pad) sm:space-y-3">
                <SeriesGroup v-for="g in it.groups" :key="g.series.id" :series="g.series" :rows="g.rows" />
              </div>
            </div>
          </Transition>
        </section>
        <template v-else>
          <SeriesGroup v-for="g in it.groups" :key="g.series.id" :series="g.series" :rows="g.rows" />
        </template>
      </div>
    </div>
  </div>
</template>
