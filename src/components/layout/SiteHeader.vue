<script setup>
/**
 * The site header, below lg (1024px) only: from there the sidebar (AppSidebar) has the logo and the pages instead.
 * A hamburger at the top left for the menu (MobileMenu: the pages, the regions, the theme), then the logo. On phones,
 * on a page with the tracker's Settings (route meta.settings), a gear at the top right for them, where people look for
 * settings first; the floating Settings button stays for reach further down. It sticks to the top, hides while
 * scrolling down and comes back on any scroll up (useHeadroom), so the menu stays in reach further down the page.
 */
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import CountBadge from '../ui/CountBadge.vue';
import SiteLogo from './SiteLogo.vue';
import { useHeadroom } from '../../composables/useHeadroom.js';
import { useTrackerStore } from '../../stores/tracker.js';

const store = useTrackerStore();
const route = useRoute();
// The tracker page (and its admin twin) has the Settings drawer; the gear shows only there.
const hasSettings = computed(() => !!route.meta.settings);
const el = ref(null);
const { hidden, reveal } = useHeadroom(el);

</script>

<template>
  <header
    ref="el"
    class="sticky top-0 z-20 border-b border-line bg-surface transition-[translate] duration-200 ease-out lg:hidden"
    :class="{ '-translate-y-full': hidden }"
    data-site-header
    @focusin="reveal"
  >
    <div class="wrap flex h-14 items-center gap-x-6 max-sm:gap-x-2">
      <!-- The hamburger first, top left, opening the menu from that side (Settings is the gear, bottom right). -->
      <button
        type="button"
        class="-ml-2.5 flex size-11 items-center justify-center rounded-ctl text-ink"
        aria-label="Menu"
        aria-haspopup="dialog"
        :aria-expanded="String(store.menuOpen)"
        @click="store.menuOpen = true"
      >
        <FaIcon icon="bars" class="text-xl" />
      </button>
      <SiteLogo />

      <button
        v-if="hasSettings"
        type="button"
        class="relative -mr-2.5 ml-auto flex size-11 items-center justify-center rounded-ctl text-ink sm:hidden"
        aria-label="Settings"
        aria-haspopup="dialog"
        :aria-expanded="String(store.toolsOpen)"
        data-header-settings
        @click="store.openTools()"
      >
        <FaIcon icon="gear" class="text-xl" />
        <CountBadge v-if="store.activeFilters" inset :count="store.activeFilters" :label="`${store.activeFilters} filters on`" />
      </button>
    </div>
  </header>
</template>
