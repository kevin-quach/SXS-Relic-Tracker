<script setup>
/**
 * How to use the tracker, as short points. In the "How to use" card above the page title, and in the Settings
 * drawer. Touch screens get the touch points instead of the mouse ones.
 */
import { computed } from 'vue';
import BulletList from '../ui/BulletList.vue';
import { hasTouch } from '../../composables/media.js';

const MOUSE = [
  'Click a relic or set bonus to collect it.',
  'Click a relic again to add a star, up to awakened; right-click to take one off or remove it.',
  'Hover a relic for its details: pick its stars there, or Collected for none.',
];
const TOUCH = [
  'Tap a relic or set bonus for its details, then collect it and pick its stars there.',
  'One tap mode (under Tracking): a tap collects and adds stars; hold for details.',
];
const items = computed(() => [
  ...(hasTouch.value ? TOUCH : MOUSE),
  'Under Tracking, pick the latest relic series your server has unlocked.',
  'Select a region’s banner to fold it away.',
  'A set whose relics are all here collects its bonuses itself, as in the game; collecting one of its bonuses raises its relics to match.',
  'Base totals count your relics at 0★; the green +% next to one is what stars and awakening add.',
  'Select a base total for what adds up to it.',
]);
</script>

<template>
  <BulletList :items="items" data-usage-hint />
</template>
