/**
 * What the toolbar offers, shared by its three forms: the page's toolbar (ToolBar), the quick toolbar
 * (QuickToolbar) and the Settings drawer (TrackerMenu), so they list the same things in the same order.
 */
import { markRaw } from 'vue';
import TrackingPanel from './TrackingPanel.vue';
import ViewPanel from './ViewPanel.vue';
import FilterPanel from './FilterPanel.vue';

/**
 * The menus: Tracking (what counts and how you collect), View (how the page looks), Filter (what shows). Each
 * panel takes an `id` (its element ids' prefix: the forms can be on the page together) and a `size`.
 * `count`: the number on the menu's button (the filters that are on), if any. `wide`: its dropdown is twice as wide,
 * for a panel that lays itself out in two columns when it has the room (FilterPanel).
 */
export const MENUS = [
  { key: 'tracking', label: 'Tracking', icon: 'list-check', panel: markRaw(TrackingPanel) },
  { key: 'view', label: 'View', icon: 'eye', panel: markRaw(ViewPanel) },
  { key: 'filter', label: 'Filter', icon: 'filter', panel: markRaw(FilterPanel), wide: true, count: (store) => store.activeFilters },
];

/**
 * The Progress actions, each opening its modal or drawer; Admin settings only on the unlocked admin page. Reset
 * (start over) isn't one: it's rare and can't be undone, so it's at the bottom of Export / import (ExportModal).
 */
export const progressActions = (store, admin) => [
  {
    key: 'export',
    label: 'Export / import',
    icon: 'file-export',
    hint: 'Saved in this browser; use a code to move or share it.',
    open: () => (store.exportOpen = true),
  },
  {
    key: 'share',
    label: 'Share',
    icon: 'share-nodes',
    hint: 'A read-only link to your collection, to show others.',
    open: () => (store.shareOpen = true),
  },
  ...(admin ? [{ key: 'admin', label: 'Admin settings', icon: 'sliders', open: () => (store.settingsOpen = true) }] : []),
];
