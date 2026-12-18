<script setup>
/**
 * The site header: logo, pages and theme (on phones, a hamburger for the menu). It sticks to the top, hides while
 * scrolling down and comes back on any scroll up (useHeadroom), so the pages stay in reach further down the page.
 */
import { ref } from 'vue';
import { routes, SITE_NAME } from '../../router.js';
import { useHeadroom } from '../../composables/useHeadroom.js';
import ThemeToggle from './ThemeToggle.vue';
import WipBadge from '../ui/WipBadge.vue';
import { useTrackerStore } from '../../stores/tracker.js';

const store = useTrackerStore();
const el = ref(null);
const { hidden, reveal } = useHeadroom(el);

const links = routes.filter((r) => r.meta?.nav);
</script>

<template>
  <header
    ref="el"
    class="sticky top-0 z-20 border-b border-line bg-surface transition-[translate] duration-200 ease-out"
    :class="{ '-translate-y-full': hidden }"
    data-site-header
    @focusin="reveal"
  >
    <div class="wrap flex h-14 items-center gap-x-6">
      <RouterLink to="/" class="flex items-center gap-2.5 font-display text-xl font-semibold text-ink max-sm:mr-auto">
        <svg viewBox="0 0 32 32" class="size-7" aria-hidden="true">
          <rect width="32" height="32" rx="8" class="fill-ink" />
          <path d="M16 6l8.5 8.5L16 26 7.5 14.5z" class="fill-accent-rail" />
          <path d="M7.5 14.5h17M16 6l-3.5 8.5L16 26l3.5-11.5z" fill="none" class="stroke-ink" stroke-width="1.3" />
        </svg>
        {{ SITE_NAME }}
      </RouterLink>

      <!-- Phones: the pages and theme are in the menu (MobileMenu), opened here. -->
      <nav aria-label="Main" class="flex gap-1 max-sm:hidden">
        <RouterLink
          v-for="link in links"
          :key="link.path"
          :to="link.path"
          class="flex shrink-0 items-center gap-1.5 rounded-ctl px-3 py-1.5 text-[14.5px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink"
          active-class="bg-raised !text-ink"
        >
          {{ link.meta.nav }}
          <WipBadge v-if="link.meta.wip" small />
        </RouterLink>
      </nav>

      <ThemeToggle class="ml-auto max-sm:hidden" />
      <button
        type="button"
        class="-mr-1.5 flex size-11 items-center justify-center rounded-ctl text-ink sm:hidden"
        aria-label="Menu"
        aria-haspopup="dialog"
        :aria-expanded="String(store.menuOpen)"
        @click="store.menuOpen = true"
      >
        <FaIcon icon="bars" class="text-xl" />
      </button>
    </div>
  </header>
</template>
