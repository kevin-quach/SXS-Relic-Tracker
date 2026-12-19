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
 * `count`: the number on the menu's button (the filters that are on), if any.
 */
export const MENUS = [
  { key: 'tracking', label: 'Tracking', icon: 'list-check', panel: markRaw(TrackingPanel) },
  { key: 'view', label: 'View', icon: 'eye', panel: markRaw(ViewPanel) },
  { key: 'filter', label: 'Filter', icon: 'filter', panel: markRaw(FilterPanel), count: (store) => store.activeFilters },
];

/** The Progress actions, each opening its modal or drawer; Admin settings only on the unlocked admin page. */
export const progressActions = (store, admin) => [
  {
    key: 'export',
    label: 'Export / import',
    icon: 'file-export',
    hint: 'Saved in this browser; use a code to move or share it.',
    open: () => (store.exportOpen = true),
  },
  { key: 'reset', label: 'Reset', icon: 'rotate-left', disabled: !store.canReset, open: () => (store.resetOpen = true) },
  ...(admin ? [{ key: 'admin', label: 'Admin settings', icon: 'sliders', open: () => (store.settingsOpen = true) }] : []),
];
