<script setup>
/**
 * The phone menu: a drawer that slides in from the right, opened by the header's hamburger or the bottom bar's
 * Menu button (store.menuOpen). It has the pages, the tracker's settings on the tracker pages (TrackerMenu),
 * and the theme. Following a page link closes it.
 */
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import SideDrawer from '../ui/SideDrawer.vue';
import ThemeToggle from './ThemeToggle.vue';
import WipBadge from '../ui/WipBadge.vue';
import TrackerMenu from '../relic-stats/TrackerMenu.vue';
import { routes } from '../../router.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { useMobile } from '../../composables/useMobile.js';

const store = useTrackerStore();
const route = useRoute();
const { mobile } = useMobile();
const links = routes.filter((r) => r.meta?.nav);
const onTracker = computed(() => ['relic-stats', 'admin'].includes(route.name));

// Leaving the phone layout (rotating, resizing) closes it; so does going to another page.
watch(mobile, (m) => !m && (store.menuOpen = false));
watch(() => route.fullPath, () => (store.menuOpen = false));

const heading = 'mb-2 font-mono text-[11px] font-medium tracking-[0.12em] text-faint uppercase';
</script>

<template>
  <SideDrawer v-model:open="store.menuOpen" title="Menu" size="menu">
    <nav aria-label="Pages" class="mb-6">
      <h3 :class="heading">Pages</h3>
      <RouterLink
        v-for="link in links"
        :key="link.path"
        :to="link.path"
        class="-mx-2 flex min-h-12 items-center gap-2 rounded-lg px-2 font-semibold text-muted"
        active-class="bg-raised !text-ink"
      >
        {{ link.meta.nav }}
        <WipBadge v-if="link.meta.wip" small />
      </RouterLink>
    </nav>
    <TrackerMenu v-if="onTracker" />
    <section class="mt-6 flex items-center justify-between border-t border-line pt-4">
      <span class="font-semibold">Theme</span>
      <ThemeToggle />
    </section>
  </SideDrawer>
</template>
