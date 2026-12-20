<script setup>
/**
 * The toolbar above the relic series: Tracking, View and Filter, each a menu (DropdownMenu with its panel, as in
 * the quick toolbar and the Settings drawer: tools.js), then Progress. Each has a "?". On touch screens a menu's
 * button opens the Settings drawer at that menu's section instead, so touch always uses the drawer.
 */
import { computed } from 'vue';
import BaseButton from '../ui/BaseButton.vue';
import ToolField from '../ui/ToolField.vue';
import DropdownMenu from '../ui/DropdownMenu.vue';
import { MENUS, progressActions } from './tools.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { useAdmin } from '../../composables/useAdmin.js';
import { hasTouch } from '../../composables/media.js';

const store = useTrackerStore();
const { active: admin } = useAdmin();

// What each item is for, shown by the "?" after its label: a few short points each.
const HELP = computed(() => ({
  tracking: [
    'Set bonuses: count set bonuses, or track relics only.',
    'Server progress: the latest relic series your server has unlocked; everything before it counts.',
    'You can also switch a single relic series on or off on its card.',
    ...(hasTouch.value ? ['Interaction mode: tap for details (Default), or tap to collect and hold for details (One tap).'] : []),
  ],
  view: [
    'Relic series: List, or Table to line the stats up in columns (wide screens).',
    ...(hasTouch.value ? [] : ['Relic details: next to the relic you hover, or pinned at the bottom right.']),
    'Icon size: Small, Medium or Large.',
    'Base totals: Full, Condensed or Hidden.',
    'Just for this browser.',
  ],
  filter: [
    'Hide collected: show only what you’re missing (pick an element too, for an elemental summon).',
    'Elements, Rarity and Stats: show only what you pick (Stats: Offense or Survival in one go).',
    'Reset filters shows everything again.',
    'Your base totals don’t change.',
  ],
  progress: [
    'Your progress saves in this browser as you go.',
    'Export / import: a code to back up, share or move your progress.',
    'To start over, use Reset progress at the bottom of Export / import. It asks first.',
  ],
}));
</script>

<template>
  <div class="flex flex-wrap items-start gap-x-5 gap-y-3">
    <!-- The menus (tools.js): Tracking, View, Filter. Each button is pressed while its menu is open (Filter also
         while filters are on, with their count). The chevron promises a dropdown, so touch, where the button
         opens the Settings drawer instead, has none. -->
    <ToolField v-for="m in MENUS" :id="m.key" :key="m.key" :label="m.label" :help="HELP[m.key]">
      <DropdownMenu :id="`${m.key}-menu`" :label="m.label" :wide="m.wide">
        <template #trigger="{ open, toggle, attrs }">
          <BaseButton
            :icon="m.icon"
            v-bind="{ ...(hasTouch ? { 'aria-haspopup': 'dialog' } : attrs), [`data-${m.key}-button`]: '' }"
            :class="{ 'pressed border': open || m.count?.(store) }"
            :aria-describedby="`${m.key}-tip`"
            @click="hasTouch ? store.openTools(m.key) : toggle()"
          >
            {{ m.label }}
            <span v-if="m.count?.(store)" class="rounded-xs bg-accent px-1 font-mono text-[10px] leading-4 text-surface" :data-filter-count="m.key === 'filter' || null">
              {{ m.count(store) }}
            </span>
            <FaIcon v-if="!hasTouch" icon="chevron-down" class="text-[10px] transition-transform" :class="{ 'rotate-180': open }" aria-hidden="true" />
          </BaseButton>
        </template>
        <component :is="m.panel" id="toolbar" />
      </DropdownMenu>
    </ToolField>
    <ToolField id="progress" label="Progress" help-title="Export / import" :help="HELP.progress" :status="store.saveStatus">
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
