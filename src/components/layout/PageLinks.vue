<script setup>
/**
 * The site's pages (router.js `meta.nav`, with `meta.icon`), in the sidebar and the menu drawer: navigation only, two
 * levels. Under the tracker's link, while you're on it (or its admin twin: route meta.settings), the `sub` slot holds
 * its own places (RegionNav: the regions), indented on a guide line.
 * rail: the sidebar folded to icons, each page's name in a label beside it on hover or focus, and no sub-items.
 */
import { useRoute } from 'vue-router';
import WipBadge from '../ui/WipBadge.vue';
import HoverLabel from '../ui/HoverLabel.vue';
import { navLinks } from '../../router.js';
import { navCurrent, navIcon, navItem, navLabel, navRail } from './nav.js';

defineProps({ rail: { type: Boolean, default: false } });
const route = useRoute();
// The page whose sub-items show: the tracker, on it or on its admin page.
const withSub = (link) => link.meta.settings && route.meta.settings;
</script>

<template>
  <nav aria-label="Pages">
    <p v-if="!rail" :class="navLabel" aria-hidden="true">Pages</p>
    <ul>
      <li v-for="link in navLinks" :key="link.path">
        <RouterLink :to="link.path" :class="[navItem, 'leading-tight', rail && navRail]" :active-class="navCurrent">
          <FaIcon :icon="link.meta.icon" :class="navIcon" aria-hidden="true" />
          <span :class="rail ? 'sr-only' : 'py-1.5'">{{ link.meta.nav }}<template v-if="rail && link.meta.wip"> (work in progress)</template></span>
          <WipBadge v-if="link.meta.wip && !rail" small class="ml-auto" />
          <HoverLabel v-if="rail">{{ link.meta.nav }}</HoverLabel>
        </RouterLink>
        <div v-if="!rail && withSub(link) && $slots.sub" class="mt-1 mb-2 ml-4 border-l border-line pl-2" data-page-sub>
          <slot name="sub" />
        </div>
      </li>
    </ul>
  </nav>
</template>
