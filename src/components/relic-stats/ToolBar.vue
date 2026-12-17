<script setup>
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';

const store = useTrackerStore();
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <BaseButton :disabled="!store.canUndo" @click="store.undo()">
      <FaIcon icon="rotate-left" class="text-[13px]" />
      Undo
    </BaseButton>
    <BaseButton :pressed="store.state.sb" @click="store.toggleSetBonuses()"><FaIcon icon="layer-group" class="text-[13px]" />Set bonuses {{ store.state.sb ? 'on' : 'off' }}</BaseButton>
    <BaseButton :pressed="store.missingOnly" @click="store.toggleMissingOnly()"><FaIcon icon="filter" class="text-[13px]" />Missing only</BaseButton>
    <BaseButton :aria-expanded="String(store.exportOpen)" aria-controls="export-panel" @click="store.exportOpen = !store.exportOpen">
      <FaIcon icon="file-export" class="text-[13px]" />
      Export / import
    </BaseButton>
    <BaseButton aria-haspopup="dialog" @click="store.settingsOpen = true">
      <FaIcon icon="sliders" class="text-[13px]" />
      Settings
    </BaseButton>
  </div>
</template>
