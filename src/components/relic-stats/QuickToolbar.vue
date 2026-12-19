<script setup>
/**
 * A compact toolbar that appears once the main toolbar has scrolled out of view.
 * Docked on the left on wide screens, at the bottom on narrower ones. It can be hidden;
 * a small tab brings it back, and the choice is remembered.
 * Phones get a floating "Settings" button at the bottom right instead (the toolbar drawer with the tracker's
 * options, TrackerDrawer); the site menu is the header's hamburger, which comes back on any scroll up (useHeadroom).
 * So do touch devices of any size (hasTouch: touch is the main input): the quick toolbar's icons explain
 * themselves only in hover tooltips, which touch doesn't have, while the button says "Settings" and its drawer
 * labels every option. From 640px the page has its toolbar, so there the button shows once that's scrolled away.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import IconButton from '../ui/IconButton.vue';
import DropdownMenu from '../ui/DropdownMenu.vue';
import FilterPanel from './FilterPanel.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { useWide } from '../../composables/useWide.js';
import { useMobile } from '../../composables/useMobile.js';
import { useScrollDirection } from '../../composables/useScrollDirection.js';
import { hasTouch } from '../../composables/useTouch.js';

const props = defineProps({ show: { type: Boolean, default: false } });
const store = useTrackerStore();
const hidden = usePersistentRef('quick-toolbar-hidden', false);
const { active: admin } = useAdmin();
const { wide: tableFits } = useWide();
const { mobile } = useMobile();
const { down, y } = useScrollDirection();
// The phone's floating button shrinks to its icon while scrolling down (not at the very top).
const collapsed = computed(() => down.value && y.value > 0);
// The floating Settings button instead of the icon toolbar: phones (always, as they have no toolbar on the page)
// and touch devices (once the page's toolbar has scrolled away).
const fab = computed(() => mobile.value || hasTouch.value);
const fabShown = computed(() => mobile.value || props.show);

// Wide enough for a bar beside the 1240px page column: dock left, tooltips to the right.
const wide = ref(false);
let mq;
const onMq = () => (wide.value = mq.matches);
onMounted(() => {
  mq = window.matchMedia('(min-width: 1360px)');
  onMq();
  mq.addEventListener('change', onMq);
});
onBeforeUnmount(() => mq?.removeEventListener('change', onMq));
const tip = computed(() => (wide.value ? 'right' : 'top'));

const totals = computed(() => store.totalsModes.find((m) => m.key === store.totalsMode) ?? store.totalsModes[0]);
const iconSize = computed(() => store.iconSizes.find((s) => s.key === store.iconSize) ?? store.iconSizes[1]);

const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
// The dividers between groups of buttons: across the bar when it's a column, down it when it's a row.
const rule = computed(() => (wide.value ? 'mx-2 my-0.5 h-px' : 'mx-0.5 my-2 w-px'));
</script>

<template>
  <!-- Phones and touch devices: a floating "Settings" button at the bottom right (like Gmail's Compose), in thumb reach; it opens the
       toolbar drawer (TrackerDrawer). A card like the desktop quick toolbar, so it follows the theme. It shows its
       label at the top of the page and after a scroll up, and shrinks to its icon while scrolling down, leaving more
       room to read. The label shrinks with a grid column (0fr ↔ 1fr), so the width animates without measuring it. -->
  <Transition
    v-if="fab"
    enter-from-class="opacity-0 scale-95"
    leave-to-class="opacity-0 scale-95"
    enter-active-class="transition duration-150"
    leave-active-class="transition duration-100"
  >
    <button
      v-if="fabShown"
      type="button"
      class="card fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 flex h-12 items-center px-[13px] text-sm font-semibold text-ink active:bg-raised"
      aria-haspopup="dialog"
      :aria-expanded="String(store.toolsOpen)"
      data-open-toolbar
      :data-collapsed="collapsed || null"
      @click="store.toolsOpen = true"
    >
      <span class="flex w-5 shrink-0 justify-center"><FaIcon icon="gear" class="text-base" /></span>
      <span
        class="grid transition-[grid-template-columns,margin] duration-200 ease-out motion-reduce:transition-none"
        :class="collapsed ? 'ml-0 grid-cols-[0fr]' : 'ml-2 grid-cols-[1fr]'"
      >
        <span class="overflow-hidden whitespace-nowrap">Settings</span>
      </span>
      <span
        v-if="store.activeFilters"
        class="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-xs bg-accent px-1 font-mono text-[11px] text-surface shadow-card"
        :aria-label="`${store.activeFilters} filters on`"
      >
        {{ store.activeFilters }}
      </span>
    </button>
  </Transition>
  <template v-else>
  <Transition
      enter-from-class="opacity-0 scale-95"
      leave-to-class="opacity-0 scale-95"
      enter-active-class="transition duration-150"
      leave-active-class="transition duration-100"
    >
      <div
        v-if="show && !hidden"
        role="toolbar"
        aria-label="Quick toolbar"
        class="card fixed z-30 flex gap-1 p-1.5"
        :class="wide ? 'top-1/2 left-4 -translate-y-1/2 flex-col' : 'bottom-4 left-1/2 -translate-x-1/2 flex-row'"
      >
        <IconButton
          icon="layer-group"
          label="Set bonuses"
          :pressed="store.state.sb"
          :tooltip="tip"
          @click="store.toggleSetBonuses()"
        />
        <!-- The Filter menu (FilterPanel), opening beside the bar on wide screens and above it otherwise. -->
        <DropdownMenu id="quick-filter-menu" label="Filter" :placement="wide ? 'right' : 'top'">
          <template #trigger="{ open, toggle, attrs }">
            <IconButton
              icon="filter"
              :label="store.activeFilters ? `Filter (${store.activeFilters} on)` : 'Filter'"
              :tooltip="open ? 'none' : tip"
              :active="open || !!store.activeFilters"
              v-bind="attrs"
              data-quick-filter
              @click="toggle"
            />
          </template>
          <FilterPanel />
        </DropdownMenu>
        <!-- Switches Cards ↔ Table (wide screens only); its icon shows the current view. -->
        <IconButton
          v-if="tableFits"
          :icon="store.seriesView === 'table' ? 'table' : 'grip'"
          :label="`View: ${store.seriesView === 'table' ? 'Table' : 'Cards'}`"
          :tooltip="tip"
          data-series-view-cycle
          @click="store.setSeriesView(store.seriesView === 'table' ? 'cards' : 'table')"
        />
        <!-- One button that steps through the sizes; it shows the current one (S, M or L). -->
        <IconButton
          :text="iconSize.label"
          :label="`Icon size: ${iconSize.name}`"
          :tooltip="tip"
          data-icon-size-cycle
          @click="store.cycleIconSize()"
        />
        <!-- Steps Full → Condensed → Hidden; its icon shows the current one. -->
        <IconButton
          :icon="totals.icon"
          :label="`Stat totals: ${totals.name}`"
          :tooltip="tip"
          data-totals-mode-cycle
          @click="store.cycleTotalsMode()"
        />
        <!-- Above: how things are shown. Below: your data and progress. -->
        <span class="bg-line" :class="rule" aria-hidden="true" />
        <IconButton icon="file-export" label="Export / import" :tooltip="tip" aria-haspopup="dialog" @click="store.exportOpen = true" />
        <IconButton icon="rotate-left" label="Reset" :tooltip="tip" :disabled="!store.canReset" aria-haspopup="dialog" @click="store.resetOpen = true" />
        <IconButton v-if="admin" icon="sliders" label="Admin settings" :tooltip="tip" aria-haspopup="dialog" @click="store.settingsOpen = true" />
        <IconButton icon="arrow-up" label="Back to top" :tooltip="tip" @click="toTop" />
        <span class="bg-line" :class="rule" aria-hidden="true" />
        <!-- A chevron toward the edge it hides into (the eye is for showing and hiding content, e.g. the totals card). -->
        <IconButton :icon="wide ? 'chevron-left' : 'chevron-down'" label="Hide quick toolbar" :tooltip="tip" @click="hidden = true" />
      </div>
    </Transition>
  
    <!-- When hidden, a small tab on the left edge brings it back. -->
    <div v-if="show && hidden" class="fixed bottom-4 left-0 z-30">
      <span class="group relative inline-flex">
        <button
          type="button"
          aria-label="Show quick toolbar"
          class="flex h-10 w-6 items-center justify-center rounded-r-ctl border border-l-0 border-line bg-surface text-faint shadow-card hover:text-ink"
          @click="hidden = false"
        >
          <FaIcon icon="chevron-right" class="text-xs" />
        </button>
        <span
          aria-hidden="true"
          class="pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded-ctl bg-ink px-2 py-1 text-xs font-semibold whitespace-nowrap text-surface opacity-0 transition-opacity group-hover:opacity-100"
        >
          Show quick toolbar
        </span>
      </span>
    </div>
  </template>
</template>
