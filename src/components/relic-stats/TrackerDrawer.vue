<script setup>
/**
 * The phone toolbar: a drawer with the tracker's options (TrackerMenu), titled "Settings" and opened by the
 * floating "Settings" button (store.toolsOpen). The site menu (MobileMenu: pages and theme) is separate, behind the header's hamburger.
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
  <SideDrawer v-model:open="store.toolsOpen" title="Settings" size="menu">
    <TrackerMenu />
  </SideDrawer>
</template>
