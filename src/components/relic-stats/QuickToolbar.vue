<script setup>
/**
 * A compact toolbar that appears once the main toolbar has scrolled out of view, at the bottom middle of the page
 * (beside the sidebar from lg: --page-inset). It can be hidden; a small tab at the page's left edge brings it back,
 * and the choice is remembered. The page's controls stay in the page; the sidebar is for navigation.
 * Below lg, where the header's hamburger replaces the sidebar, a floating "Settings" button at the bottom right
 * takes its place (the toolbar drawer with the tracker's options, TrackerDrawer), so both switch at one breakpoint.
 * So do touch devices of any size (hasTouch: touch is the main input): the quick toolbar's icons explain
 * themselves only in hover tooltips, which touch doesn't have, while the button says "Settings" and its drawer
 * labels every option. Phones have no toolbar on the page, so there it always shows; from 640px it shows once the
 * page's toolbar has scrolled away. It hides while its drawer is open (the drawer pushes the page aside).
 */
import { computed } from 'vue';
import IconButton from '../ui/IconButton.vue';
import DropdownMenu from '../ui/DropdownMenu.vue';
import FadeTransition from '../ui/FadeTransition.vue';
import CountBadge from '../ui/CountBadge.vue';
import HoverLabel from '../ui/HoverLabel.vue';
import { MENUS, progressActions } from './tools.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { hasTouch, mobile, sidebar } from '../../composables/media.js';
import { useScrollDirection } from '../../composables/useScrollDirection.js';
import { useFooterLift } from '../../composables/useFooterLift.js';

const props = defineProps({ show: { type: Boolean, default: false } });
const store = useTrackerStore();
const hidden = usePersistentRef('quick-toolbar-hidden', false);
const { active: admin } = useAdmin();
const { down, y } = useScrollDirection();
// The phone's floating button shrinks to its icon while scrolling down (not at the very top).
const collapsed = computed(() => down.value && y.value > 0);
// The floating Settings button instead of the icon toolbar: below lg (with the hamburger) and on touch devices.
// Phones always show it, as they have no toolbar on the page; wider screens once the page's toolbar has scrolled away.
const fab = computed(() => !sidebar.value || hasTouch.value);
const fabShown = computed(() => (mobile.value || props.show) && !store.toolsOpen);

// Tooltips and menus open above the bar.
const tip = 'top';
const menuLabel = (m) => (m.count?.(store) ? `${m.label} (${m.count(store)} on)` : m.label);

// At the bottom of the page the bar, its tab and the Settings button sit on top of the footer, clear of its text
// and the theme switch. The Settings button also keeps clear of the phone's home indicator (safe area).
const footerLift = useFooterLift();
const bottom = computed(() => ({ bottom: `calc(1rem + ${footerLift.value}px)` }));
const fabBottom = computed(() => ({ bottom: `calc(1rem + max(env(safe-area-inset-bottom, 0px), ${footerLift.value}px))` }));

const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
// The dividers between groups of buttons, down the bar.
const rule = 'mx-0.5 my-2 w-px';
</script>

<template>
  <!-- Below lg and on touch devices: a floating "Settings" button at the bottom right (like Gmail's Compose), in thumb reach; it opens the
       toolbar drawer (TrackerDrawer). A card like the desktop quick toolbar, so it follows the theme. It shows its
       label at the top of the page and after a scroll up, and shrinks to its icon while scrolling down, leaving more
       room to read. The label shrinks with a grid column (0fr ↔ 1fr), so the width animates without measuring it. -->
  <FadeTransition v-if="fab" scale>
    <button
      v-if="fabShown"
      type="button"
      class="card fixed right-4 z-30 flex h-12 items-center px-[13px] text-sm font-semibold text-ink active:bg-raised"
      aria-haspopup="dialog"
      :aria-expanded="String(store.toolsOpen)"
      :style="fabBottom"
      data-open-toolbar
      :data-collapsed="collapsed || null"
      @click="store.openTools()"
    >
      <span class="flex w-5 shrink-0 justify-center"><FaIcon icon="gear" class="text-base" /></span>
      <span
        class="grid transition-[grid-template-columns,margin] duration-200 ease-out motion-reduce:transition-none"
        :class="collapsed ? 'ml-0 grid-cols-[0fr]' : 'ml-2 grid-cols-[1fr]'"
      >
        <span class="overflow-hidden whitespace-nowrap">Settings</span>
      </span>
      <CountBadge v-if="store.activeFilters" :count="store.activeFilters" :label="`${store.activeFilters} filters on`" />
    </button>
  </FadeTransition>
  <template v-else>
    <FadeTransition scale>
      <div
        v-if="show && !hidden"
        role="toolbar"
        aria-label="Quick toolbar"
        class="card fixed left-[calc(50%+var(--page-inset)/2)] z-30 flex -translate-x-1/2 flex-row gap-1 p-1.5"
        :style="bottom"
      >
        <!-- The same menus as the toolbar, in the same order (tools.js), opening above the bar. -->
        <DropdownMenu v-for="m in MENUS" :id="`quick-${m.key}-menu`" :key="m.key" :label="m.label" :placement="tip" :wide="m.wide">
          <template #trigger="{ open, toggle, attrs }">
            <IconButton
              :icon="m.icon"
              :label="menuLabel(m)"
              :tooltip="open ? 'none' : tip"
              :active="open || !!m.count?.(store)"
              v-bind="{ ...attrs, [`data-quick-${m.key}`]: '' }"
              @click="toggle"
            />
          </template>
          <component :is="m.panel" id="quick" />
        </DropdownMenu>
        <!-- Above: the menus. Below: your data and progress. -->
        <span class="bg-line" :class="rule" aria-hidden="true" />
        <IconButton
          v-for="a in progressActions(store, admin)"
          :key="a.key"
          :icon="a.icon"
          :label="a.label"
          :tooltip="tip"
          :disabled="a.disabled"
          aria-haspopup="dialog"
          @click="a.open()"
        />
        <IconButton icon="arrow-up" label="Back to top" :tooltip="tip" @click="toTop" />
        <span class="bg-line" :class="rule" aria-hidden="true" />
        <!-- A chevron toward the edge it hides into (the eye is for showing and hiding content, e.g. the totals card). -->
        <IconButton icon="chevron-down" label="Hide quick toolbar" :tooltip="tip" @click="hidden = true" />
      </div>
    </FadeTransition>

    <!-- When hidden, a small tab on the left edge brings it back. -->
    <div v-if="show && hidden" class="fixed left-(--page-inset) z-30" :style="bottom" data-quick-tab>
      <span class="group relative inline-flex">
        <button
          type="button"
          aria-label="Show quick toolbar"
          class="flex h-10 w-6 items-center justify-center rounded-r-ctl border border-l-0 border-line bg-surface text-faint shadow-card hover:text-ink"
          @click="hidden = false"
        >
          <FaIcon icon="chevron-right" class="text-xs" />
        </button>
        <HoverLabel>Show quick toolbar</HoverLabel>
      </span>
    </div>
  </template>
</template>
