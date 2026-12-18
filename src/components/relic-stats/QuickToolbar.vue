<script setup>
/**
 * A compact toolbar that appears once the main toolbar has scrolled out of view.
 * Docked on the left on wide screens, at the bottom on narrower ones. It can be hidden;
 * a small tab brings it back, and the choice is remembered.
 * Phones get a slim bar flush at the bottom instead, always there, within thumb reach: Toolbar (the drawer with the tracker's options, TrackerDrawer) and, last on the right like
 * the header's hamburger, Menu (the site menu).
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

defineProps({ show: { type: Boolean, default: false } });
const store = useTrackerStore();
const hidden = usePersistentRef('quick-toolbar-hidden', false);
const { active: admin } = useAdmin();
const { wide: tableFits } = useWide();
const { mobile } = useMobile();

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
  <div
    v-if="mobile"
    role="toolbar"
    aria-label="Quick toolbar"
    class="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-card backdrop-blur"
  >
    <button
      type="button"
      class="flex h-14 flex-1 items-center justify-center gap-2 font-semibold text-ink active:bg-raised"
      aria-haspopup="dialog"
      :aria-expanded="String(store.toolsOpen)"
      data-open-toolbar
      @click="store.toolsOpen = true"
    >
      <FaIcon icon="toolbox" class="text-[17px]" /> Toolbar
      <span v-if="store.activeFilters" class="rounded-xs bg-accent px-1 font-mono text-[10px] leading-4 text-surface" :aria-label="`${store.activeFilters} filters on`">
        {{ store.activeFilters }}
      </span>
    </button>
    <span class="my-3 w-px bg-line" aria-hidden="true" />
    <button
      type="button"
      class="flex h-14 flex-1 items-center justify-center gap-2 font-semibold text-ink active:bg-raised"
      aria-haspopup="dialog"
      :aria-expanded="String(store.menuOpen)"
      data-open-menu
      @click="store.menuOpen = true"
    >
      <FaIcon icon="bars" class="text-[17px]" /> Menu
    </button>
  </div>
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
        <IconButton v-if="admin" icon="sliders" label="Settings" :tooltip="tip" aria-haspopup="dialog" @click="store.settingsOpen = true" />
        <IconButton icon="arrow-up" label="Back to top" :tooltip="tip" @click="toTop" />
        <span class="bg-line" :class="rule" aria-hidden="true" />
        <!-- A chevron toward the edge it hides into (the eye is for showing and hiding content, e.g. the totals). -->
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
