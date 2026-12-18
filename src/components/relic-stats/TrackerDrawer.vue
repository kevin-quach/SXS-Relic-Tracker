<script setup>
/**
 * The phone toolbar: a drawer with the tracker's options (TrackerMenu), opened by the bottom bar's Toolbar button
 * (store.toolsOpen). The site menu (MobileMenu: pages and theme) is separate, behind the header's hamburger.
 * Leaving the phone layout or the page closes it.
 */
import { onBeforeUnmount, watch } from 'vue';
import SideDrawer from '../ui/SideDrawer.vue';
import TrackerMenu from './TrackerMenu.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useMobile } from '../../composables/useMobile.js';

const store = useTrackerStore();
const { mobile } = useMobile();
watch(mobile, (m) => !m && (store.toolsOpen = false));
onBeforeUnmount(() => (store.toolsOpen = false));
</script>

<template>
  <SideDrawer v-model:open="store.toolsOpen" title="Toolbar" size="menu">
    <TrackerMenu />
  </SideDrawer>
</template>
