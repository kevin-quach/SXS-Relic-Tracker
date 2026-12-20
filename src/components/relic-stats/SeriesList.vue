<script setup>
import { computed, nextTick } from "vue";
import { collapse } from "../../composables/useCollapse.js";
import { useSeriesJump } from "../../composables/useSeriesJump.js";
import SeriesGroup from "./SeriesGroup.vue";
import RegionHeading from "./RegionHeading.vue";
import BaseButton from "../ui/BaseButton.vue";
import { useTrackerStore } from "../../stores/tracker.js";
import { regionsOf } from "../../data/index.js";
import { MAX_COUNT, regionKey } from "../../core/model.js";

const store = useTrackerStore();
const { scrollToCard } = useSeriesJump();

// A banner folds its region away or unfolds it (sliding, useCollapse). Unfolding also scrolls the region card in
// below the sticky totals, so what just opened is in view.
async function toggle(sec, banner) {
  const opening = sec.hidden;
  store.toggleRegionHidden(sec.region);
  if (!opening) return;
  await nextTick();
  scrollToCard(banner.closest("[data-region-card]"));
}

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
const parts = computed(() =>
  [false, true]
    .map((locked) => ({
      locked,
      sections: sections.value.filter((sec) => sec.locked === locked),
    }))
    .filter((p) => p.sections.length),
);
const anyLocked = computed(() => sections.value.some((sec) => sec.locked));
// Across the whole page, scrollbar included (body clips the overflow): margins out to the edges, padding back in.
const BLEED = "mx-[calc(50%-50vw)] px-[calc(50vw-50%)]";
// Where the bottom padding goes: under the locked regions when there are some, so their tint reaches the footer.
const END_PAD = "pb-24 dock:pb-12";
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
    <template v-for="part in parts" :key="String(part.locked)">
      <!-- The line: its lower half already in the locked tint, so the text sits on the edge between the two. -->
      <div
        v-if="part.locked"
        class="mt-6 flex items-center gap-3 bg-[linear-gradient(transparent_50%,var(--color-locked)_50%)] sm:mt-10"
        :class="BLEED"
        data-locked-divider
      >
        <span
          class="flex-1 border-t border-dashed border-line-strong"
          aria-hidden="true"
        />
        <span
          class="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted uppercase"
        >
          <FaIcon icon="lock" class="text-[11px]" aria-hidden="true" />Not yet
          unlocked
        </span>
        <span
          class="flex-1 border-t border-dashed border-line-strong"
          aria-hidden="true"
        />
      </div>
      <div
        :class="part.locked && [BLEED, END_PAD, 'flow-root bg-locked']"
        :data-locked-regions="part.locked || undefined"
      >
        <template v-for="sec in part.sections" :key="sec.key">
          <!-- overflow-clip (not hidden) rounds the banner's corners without breaking the sticky table headers inside. -->
          <section
            v-if="sec.regions.length"
            class="card mt-5 overflow-clip first:mt-4 sm:mt-8 sm:first:mt-5"
            data-region-card
          >
            <RegionHeading
              :regions="sec.regions"
              :hidden="sec.hidden"
              @toggle="(el) => toggle(sec, el)"
            />
            <Transition
              :css="false"
              @enter="collapse.enter"
              @leave="collapse.leave"
            >
              <!-- The padding is on an inner box: the outer one slides from 0 height (padding would hold it open). -->
              <div
                v-if="sec.groups.length"
                class="border-t border-line bg-ground"
                data-region-body
              >
                <div class="space-y-2 p-(--region-pad) sm:space-y-3">
                  <SeriesGroup
                    v-for="g in sec.groups"
                    :key="g.series.id"
                    :series="g.series"
                    :rows="g.rows"
                  />
                </div>
              </div>
            </Transition>
          </section>
          <SeriesGroup
            v-for="g in sec.regions.length ? [] : sec.groups"
            :key="g.series.id"
            :series="g.series"
            :rows="g.rows"
          />
        </template>
      </div>
    </template>
  </div>
</template>
