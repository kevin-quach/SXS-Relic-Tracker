<script setup>
/**
 * The phone toolbar: a drawer with the tracker's options (TrackerMenu), titled "Settings" and opened by the
 * floating "Settings" button (store.toolsOpen). The site menu (MobileMenu: pages and theme) is separate, behind the header's hamburger.
 * Below lg (where the header's hamburger shows) and on touch screens; it pushes the page to the left as it opens
 * (SideDrawer push). Reaching the quick toolbar's layout (lg with a mouse) or leaving the page closes it.
 */
import { onBeforeUnmount, watch } from 'vue';
import SideDrawer from '../ui/SideDrawer.vue';
import TrackerMenu from './TrackerMenu.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { hasTouch, sidebar } from '../../composables/media.js';

const store = useTrackerStore();
watch(() => sidebar.value && !hasTouch.value, (quick) => quick && (store.toolsOpen = false));
onBeforeUnmount(() => (store.toolsOpen = false));
</script>

<template>
  <SideDrawer v-model:open="store.toolsOpen" title="Settings" size="menu" push>
    <TrackerMenu />
  </SideDrawer>
</template>
