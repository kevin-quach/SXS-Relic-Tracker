<script setup>
import BaseButton from '../ui/BaseButton.vue';
import HoverTip from '../ui/HoverTip.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { confirmReset, startRegionsText } from './reset.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();

// What each button is for, shown in a tooltip on hover and keyboard focus.
const TIPS = {
  sets: 'Whether set bonuses (complete set, 3-star and awakened) count toward the totals and show in the relic series cards. If you just want to track relics and not sets, switch it off; switch it back on any time.',
  hide: 'Folds away the relic series you’ve switched off, so the page only shows the ones you’re tracking: useful for regions your server hasn’t reached yet. Their headers stay, so you can switch them back on. Your totals don’t change.',
  export:
    'Your progress saves automatically in this browser. Export gives you a code to keep a copy, share it, or move to another device or browser; import loads a code.',
  reset: `Goes back to the state of a fresh server: clears every tick and star and turns set bonuses on${
    startRegionsText ? `, with ${startRegionsText} unlocked and every other region hidden and switched off` : ''
  }. Asks first.`,
};
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <HoverTip id="set-bonuses-tip" title="Set bonuses on / off" :text="TIPS.sets">
      <BaseButton :pressed="store.state.sb" aria-describedby="set-bonuses-tip" @click="store.toggleSetBonuses()">
        <FaIcon icon="layer-group" class="text-[13px]" />
        Set bonuses {{ store.state.sb ? 'on' : 'off' }}
      </BaseButton>
    </HoverTip>
    <HoverTip id="hide-disabled-tip" title="Hide disabled" :text="TIPS.hide">
      <BaseButton :pressed="store.hideDisabled" aria-describedby="hide-disabled-tip" @click="store.toggleHideDisabled()">
        <FaIcon icon="filter" class="text-[13px]" />
        Hide disabled
      </BaseButton>
    </HoverTip>
    <HoverTip id="export-tip" title="Export / import" :text="TIPS.export">
      <BaseButton aria-haspopup="dialog" aria-describedby="export-tip" @click="store.exportOpen = true">
        <FaIcon icon="file-export" class="text-[13px]" />
        Export / import
      </BaseButton>
    </HoverTip>
    <HoverTip id="reset-tip" title="Reset" :text="TIPS.reset">
      <BaseButton :disabled="!store.canReset" aria-describedby="reset-tip" @click="store.resetProgress(confirmReset)">
        <FaIcon icon="rotate-left" class="text-[13px]" />
        Reset
      </BaseButton>
    </HoverTip>
    <!-- Settings only on the admin page, once unlocked (see admin.config.js). -->
    <BaseButton v-if="admin" aria-haspopup="dialog" @click="store.settingsOpen = true">
      <FaIcon icon="sliders" class="text-[13px]" />
      Settings
    </BaseButton>
  </div>
</template>
