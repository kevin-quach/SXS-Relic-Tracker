<script setup>
/**
 * The toolbar above the relic series: Tracking, View and Filter, each a menu (DropdownMenu with its panel, as in
 * the quick toolbar and the Settings drawer: tools.js), then Progress. Each has a "?".
 */
import BaseButton from '../ui/BaseButton.vue';
import ToolField from '../ui/ToolField.vue';
import DropdownMenu from '../ui/DropdownMenu.vue';
import { MENUS, progressActions } from './tools.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { startRegionsText } from './reset.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();

// What each item is for, shown by the "?" after its label.
const HELP = {
  filter: 'Choose what the page shows. Hide disabled folds away the relic series you’ve switched off (their headers stay, so you can switch them back on): useful for regions your server hasn’t reached yet. Elements shows only relics and sets of the elements you pick, and Rarity only those of the rarities you pick (Mythic, Legendary, Epic). Reset filters shows everything again. Your totals don’t change. Just for this browser.',
  view: 'How the page looks, just for this browser. Relic series: Cards, or Table (wide screens), which lines the 9 stats up in columns so you can read one stat down the page. Icon size of the relics and sets. Stat totals: Full, Condensed or Hidden; each total is the base value of what you’ve collected (as if every relic were 0★) out of the most it can be, and the green +% is the extra your relics’ stars add on top.',
  tracking:
    'What counts and how you collect. Set bonuses: whether complete-set, 3-star and awakened bonuses count toward the totals and show in the relic series cards (choose Relics only to track just relics). Regions: switch on the regions your server has reached, and all their relic series count (a region’s relic series can still be switched one by one on their cards; relic series shared by two regions count once both are on). On a touch screen, the interaction mode: Default (a tap opens a relic’s details, where you collect it) or One tap (a tap collects it and adds stars; press and hold for details; just for this browser).',
  progress: `Your progress saves automatically in this browser. Export / import gives you a code to keep a copy, share it, or move to another device or browser, and loads a code. Reset goes back to the state of a fresh server: clears what you’ve collected and all stars, and turns set bonuses on${
    startRegionsText ? `, with ${startRegionsText} unlocked and every other region hidden and switched off` : ''
  }. It asks first.`,
};
</script>

<template>
  <div class="flex flex-wrap items-start gap-x-5 gap-y-3">
    <!-- The menus (tools.js): Tracking, View, Filter. Each button is pressed while its menu is open (Filter also
         while filters are on, with their count). -->
    <ToolField v-for="m in MENUS" :id="m.key" :key="m.key" :label="m.label" :help="HELP[m.key]">
      <DropdownMenu :id="`${m.key}-menu`" :label="m.label">
        <template #trigger="{ open, toggle, attrs }">
          <BaseButton
            :icon="m.icon"
            v-bind="{ ...attrs, [`data-${m.key}-button`]: '' }"
            :class="{ 'pressed border': open || m.count?.(store) }"
            :aria-describedby="`${m.key}-tip`"
            @click="toggle"
          >
            {{ m.label }}
            <span v-if="m.count?.(store)" class="rounded-xs bg-accent px-1 font-mono text-[10px] leading-4 text-surface" :data-filter-count="m.key === 'filter' || null">
              {{ m.count(store) }}
            </span>
            <FaIcon icon="chevron-down" class="text-[10px] transition-transform" :class="{ 'rotate-180': open }" aria-hidden="true" />
          </BaseButton>
        </template>
        <component :is="m.panel" id="toolbar" />
      </DropdownMenu>
    </ToolField>
    <ToolField id="progress" label="Progress" help-title="Export / import and Reset" :help="HELP.progress" :status="store.saveStatus">
      <BaseButton
        v-for="a in progressActions(store, admin)"
        :key="a.key"
        :icon="a.icon"
        :disabled="a.disabled"
        aria-haspopup="dialog"
        aria-describedby="progress-tip"
        @click="a.open()"
      >
        {{ a.label }}
      </BaseButton>
    </ToolField>
  </div>
</template>
