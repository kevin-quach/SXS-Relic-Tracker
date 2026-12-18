<script setup>
import BaseButton from '../ui/BaseButton.vue';
import HoverTip from '../ui/HoverTip.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { startRegionsText } from './reset.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();

// What each button is for, shown in a tooltip on hover and keyboard focus.
const TIPS = {
  sets: 'Whether set bonuses (complete set, 3-star and awakened) count toward the totals and show in the relic series cards. If you just want to track relics and not sets, switch it off; switch it back on any time.',
  hide: 'Folds away the relic series you’ve switched off, so the page only shows the ones you’re tracking: useful for regions your server hasn’t reached yet. Their headers stay, so you can switch them back on. Your totals don’t change.',
  iconSize: 'How big the relic and set icons are in the relic series cards and stat details. Just for this browser.',
  export:
    'Your progress saves automatically in this browser. Export gives you a code to keep a copy, share it, or move to another device or browser; import loads a code.',
  reset: `Goes back to the state of a fresh server: clears every tick and star and turns set bonuses on${
    startRegionsText ? `, with ${startRegionsText} unlocked and every other region hidden and switched off` : ''
  }. Asks first.`,
};
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <!-- Toggle buttons: a fixed label, with the state shown by the pressed style (and a check mark). -->
    <HoverTip id="set-bonuses-tip" title="Set bonuses" :text="TIPS.sets">
      <BaseButton icon="layer-group" :pressed="store.state.sb" aria-describedby="set-bonuses-tip" @click="store.toggleSetBonuses()">
        Set bonuses
      </BaseButton>
    </HoverTip>
    <HoverTip id="hide-disabled-tip" title="Hide disabled" :text="TIPS.hide">
      <BaseButton icon="filter" :pressed="store.hideDisabled" aria-describedby="hide-disabled-tip" @click="store.toggleHideDisabled()">
        Hide disabled
      </BaseButton>
    </HoverTip>
    <!-- A button group: one of three sizes is always pressed. -->
    <HoverTip id="icon-size-tip" title="Icon size" :text="TIPS.iconSize">
      <div
        role="group"
        aria-label="Icon size"
        aria-describedby="icon-size-tip"
        class="inline-flex min-h-10 items-center rounded-full border border-line bg-surface p-1 text-sm font-semibold"
      >
        <FaIcon icon="image" class="mr-1.5 ml-2 text-[13px] text-muted" aria-hidden="true" />
        <button
          v-for="s in store.iconSizes"
          :key="s.key"
          type="button"
          :aria-label="s.name"
          :title="s.name"
          :aria-pressed="String(store.iconSize === s.key)"
          data-icon-size
          class="flex h-8 min-w-8 items-center justify-center rounded-full px-2 transition-colors"
          :class="store.iconSize === s.key ? 'bg-accent-wash text-accent ring-1 ring-accent-rail' : 'text-muted hover:bg-raised hover:text-ink'"
          @click="store.setIconSize(s.key)"
        >
          {{ s.label }}
        </button>
      </div>
    </HoverTip>
    <HoverTip id="export-tip" title="Export / import" :text="TIPS.export">
      <BaseButton aria-haspopup="dialog" aria-describedby="export-tip" @click="store.exportOpen = true">
        <FaIcon icon="file-export" class="text-[13px]" />
        Export / import
      </BaseButton>
    </HoverTip>
    <HoverTip id="reset-tip" title="Reset" :text="TIPS.reset">
      <BaseButton :disabled="!store.canReset" aria-haspopup="dialog" aria-describedby="reset-tip" @click="store.resetOpen = true">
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
