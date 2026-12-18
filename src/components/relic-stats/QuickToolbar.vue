<script setup>
/**
 * A compact toolbar that appears once the main toolbar has scrolled out of view.
 * Docked on the left on wide screens, at the bottom on narrower ones. It can be hidden;
 * a small tab brings it back, and the choice is remembered.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import IconButton from '../ui/IconButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { useWide } from '../../composables/useWide.js';

defineProps({ show: { type: Boolean, default: false } });
const store = useTrackerStore();
const hidden = usePersistentRef('quick-toolbar-hidden', false);
const { active: admin } = useAdmin();
const { wide: tableFits } = useWide();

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

const iconSize = computed(() => store.iconSizes.find((s) => s.key === store.iconSize) ?? store.iconSizes[1]);

const toTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
</script>

<template>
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
      <IconButton
        icon="filter"
        label="Hide disabled"
        :pressed="store.hideDisabled"
        :tooltip="tip"
        @click="store.toggleHideDisabled()"
      />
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
      <IconButton icon="file-export" label="Export / import" :tooltip="tip" aria-haspopup="dialog" @click="store.exportOpen = true" />
      <IconButton icon="rotate-left" label="Reset" :tooltip="tip" :disabled="!store.canReset" aria-haspopup="dialog" @click="store.resetOpen = true" />
      <IconButton v-if="admin" icon="sliders" label="Settings" :tooltip="tip" aria-haspopup="dialog" @click="store.settingsOpen = true" />
      <IconButton icon="arrow-up" label="Back to top" :tooltip="tip" @click="toTop" />
      <span class="bg-line" :class="wide ? 'mx-2 my-0.5 h-px' : 'mx-0.5 my-2 w-px'" aria-hidden="true" />
      <IconButton icon="eye-slash" label="Hide quick toolbar" :tooltip="tip" @click="hidden = true" />
    </div>
  </Transition>

  <!-- When hidden, a small tab on the left edge brings it back. -->
  <div v-if="show && hidden" class="fixed bottom-4 left-0 z-30">
    <span class="group relative inline-flex">
      <button
        type="button"
        aria-label="Show quick toolbar"
        class="flex h-10 w-6 items-center justify-center rounded-r-lg border border-l-0 border-line bg-surface text-faint shadow-card hover:text-ink"
        @click="hidden = false"
      >
        <FaIcon icon="chevron-right" class="text-xs" />
      </button>
      <span
        aria-hidden="true"
        class="pointer-events-none absolute top-1/2 left-full ml-2 -translate-y-1/2 rounded-md bg-ink px-2 py-1 text-xs font-semibold whitespace-nowrap text-surface opacity-0 transition-opacity group-hover:opacity-100"
      >
        Show quick toolbar
      </span>
    </span>
  </div>
</template>
