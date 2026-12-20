<script setup>
/**
 * The phone menu: a drawer that slides in from the left, under the header's hamburger (store.menuOpen), so it isn't
 * mistaken for Settings (the floating button and its drawer, on the right).
 * Site things only: the pages and the theme (in the footer on wider screens; on phones the floating Settings button
 * would cover it there). The tracker's options are in the floating Toolbar button's drawer
 * (TrackerDrawer). Following a page link closes it.
 */
import { watch } from 'vue';
import { useRoute } from 'vue-router';
import SideDrawer from '../ui/SideDrawer.vue';
import WipBadge from '../ui/WipBadge.vue';
import ThemeToggle from './ThemeToggle.vue';
import { navLinks } from '../../router.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { mobile } from '../../composables/media.js';

const store = useTrackerStore();
const route = useRoute();

// Leaving the phone layout (rotating, resizing) closes it; so does going to another page.
watch(mobile, (m) => !m && (store.menuOpen = false));
watch(() => route.fullPath, () => (store.menuOpen = false));

const heading = 'eyebrow mb-2';
</script>

<template>
  <SideDrawer v-model:open="store.menuOpen" title="Menu" size="menu" side="left">
    <nav aria-label="Pages" class="mb-6">
      <h3 :class="heading">Pages</h3>
      <RouterLink
        v-for="link in navLinks"
        :key="link.path"
        :to="link.path"
        class="-mx-2 flex min-h-12 items-center gap-2 rounded-ctl px-2 font-semibold text-muted"
        active-class="bg-raised !text-ink"
      >
        {{ link.meta.nav }}
        <WipBadge v-if="link.meta.wip" small />
      </RouterLink>
    </nav>
    <section class="flex items-center justify-between border-t border-line pt-4">
      <span class="font-semibold">Dark theme</span>
      <ThemeToggle />
    </section>
  </SideDrawer>
</template>
