<script setup>
/**
 * The menu below lg (1024px), where there's no sidebar: the sidebar in a drawer that slides in from the left, under the
 * header's hamburger (store.menuOpen), so it isn't mistaken for Settings (the floating button and its drawer, on the
 * right). The pages (under the tracker's link, its regions to jump to) and the theme. Following a page link or a region
 * closes it, and so does the screen growing to where the sidebar shows.
 */
import { watch } from 'vue';
import { useRoute } from 'vue-router';
import SideDrawer from '../ui/SideDrawer.vue';
import ThemeToggle from './ThemeToggle.vue';
import PageLinks from './PageLinks.vue';
import RegionNav from './RegionNav.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { sidebar } from '../../composables/media.js';

const store = useTrackerStore();
const route = useRoute();

watch(sidebar, (s) => s && (store.menuOpen = false));
watch(() => route.fullPath, () => (store.menuOpen = false));
</script>

<template>
  <SideDrawer v-model:open="store.menuOpen" title="Menu" size="menu" side="left" push>
    <div class="-mx-2">
      <PageLinks>
        <template #sub><RegionNav @jump="store.menuOpen = false" /></template>
      </PageLinks>
    </div>
    <section class="mt-6 flex items-center justify-between border-t border-line pt-4">
      <span class="font-semibold">Dark theme</span>
      <ThemeToggle />
    </section>
  </SideDrawer>
</template>
