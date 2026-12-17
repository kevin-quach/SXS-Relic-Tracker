<script setup>
import PageHeader from '../components/layout/PageHeader.vue';
import ToolBar from '../components/relic-stats/ToolBar.vue';
import ExportPanel from '../components/relic-stats/ExportPanel.vue';
import TotalsBar from '../components/relic-stats/TotalsBar.vue';
import StatDetails from '../components/relic-stats/StatDetails.vue';
import SeriesList from '../components/relic-stats/SeriesList.vue';
import SettingsDrawer from '../components/relic-stats/SettingsDrawer.vue';
import QuickToolbar from '../components/relic-stats/QuickToolbar.vue';
import RelicPopover from '../components/relic-stats/RelicPopover.vue';
import { ref } from 'vue';
import { useInView } from '../composables/useInView.js';
import { useTrackerStore } from '../stores/tracker.js';

const store = useTrackerStore();
const toolbar = ref(null);
const toolbarInView = useInView(toolbar);
</script>

<template>
  <main>
    <PageHeader
      eyebrow="Tracker"
      title="Relic Special Stat Tracker"
      intro="Tracks the special stats from relics and set bonuses: crit, accuracy, block, DMG boost, DMG RES and healing boost. Effect Hit Rate and Effect RES aren't tracked. Tick what you own to see what each stat adds up to."
    >
      <div ref="toolbar" class="mt-5 scroll-mt-4"><ToolBar /></div>
      <p class="mt-3 text-sm text-faint">
        Select a relic or set to tick it. Hover a relic for its details and to set its stars.
        Switch a relic series off to leave it out of the totals. A region banner's eye button hides or shows its
        relic series. Select a stat total for its details.
        <span role="status" class="text-muted">{{ store.saveStatus }}</span>
      </p>
      <ExportPanel v-if="store.exportOpen" id="export-panel" />
    </PageHeader>
    <div class="wrap">
      <TotalsBar />
      <SeriesList />
    </div>
    <SettingsDrawer />
    <StatDetails />
    <QuickToolbar :show="!toolbarInView" :anchor="toolbar" />
    <RelicPopover />
  </main>
</template>
