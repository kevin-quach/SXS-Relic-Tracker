<script setup>
/**
 * A shared relic collection (/#/share/<code>, made by the tracker's Share): read-only, and separate from the
 * visitor's own progress, which it never reads or changes. The code is decoded (decodeShare), turned into a snapshot
 * (buildSnapshot) and drawn by ShareSnapshot; the relic details read it through a read-only view (useTrackerView).
 * A code that can't be read says so, with a way to the tracker.
 */
import { computed, watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import { data, listText } from '../data/index.js';
import { decodeShare } from '../core/share/codec.js';
import { buildSnapshot } from '../core/share/snapshot.js';
import { defaultState } from '../core/model.js';
import { provideTrackerView, readonlyView } from '../composables/useTrackerView.js';
import { SITE_NAME } from '../router.js';
import ShareSnapshot from '../components/share/ShareSnapshot.vue';
import RelicPopover from '../components/relic-stats/RelicPopover.vue';

const route = useRoute();
const shared = computed(() => decodeShare(route.params.code, data));
const snapshot = computed(() => shared.value && buildSnapshot(data, shared.value.state, shared.value.meta, shared.value.skipped));

// The details read whichever collection the link holds (the route can change to another share).
const view = computed(() => readonlyView(data, shared.value?.state ?? defaultState(data)));
provideTrackerView({
  data,
  readonly: true,
  isTicked: (key) => view.value.isTicked(key),
  star: (key) => view.value.star(key),
  rate: (row, stat) => view.value.rate(row, stat),
  valueAt: (row, stat, s) => view.value.valueAt(row, stat, s),
});

watchEffect(() => {
  const name = snapshot.value?.meta.name;
  document.title = `${name ? `${name} · ` : ''}Shared relic collection · ${SITE_NAME}`;
});
</script>

<template>
  <main class="wrap w-full pt-6 pb-10 sm:pt-9">
    <template v-if="snapshot">
      <p v-if="shared.skipped.length" class="mb-4 text-sm text-muted" role="note" data-share-skipped>
        Some relic series changed since this was shared, so they aren’t shown: {{ listText(shared.skipped) }}.
      </p>
      <ShareSnapshot :snapshot="snapshot" />
      <p class="mt-8 text-center text-sm text-muted">
        Made with {{ SITE_NAME }}.
        <RouterLink to="/stats" class="font-semibold text-accent underline decoration-accent-rail underline-offset-2 hover:decoration-accent">Track your own relics</RouterLink>
      </p>
      <RelicPopover />
    </template>
    <div v-else class="card mx-auto max-w-lg p-6 text-center" data-share-invalid>
      <h1 class="text-2xl tracking-tight">This share link can’t be read</h1>
      <p class="mt-2 text-sm text-muted">It may have been cut off when it was copied. Ask for the link again, or start your own tracker.</p>
      <RouterLink to="/stats" class="mt-5 inline-flex min-h-10 items-center rounded-ctl bg-ink px-4 text-sm font-semibold text-surface hover:opacity-90">
        Open the tracker
      </RouterLink>
    </div>
  </main>
</template>
