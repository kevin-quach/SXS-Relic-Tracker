import { watch } from 'vue';
import { usePersistentRef } from './usePersistentRef.js';

/**
 * Whether the sidebar (lg up, AppSidebar) is folded to a rail of icons, remembered per browser (`sidebar-collapsed`).
 * Published on <html> as data-sidebar-rail, which narrows --sidebar-w (app.css), so the page beside it widens.
 */
export const sidebarCollapsed = usePersistentRef('sidebar-collapsed', false);
if (typeof document !== 'undefined')
  watch(sidebarCollapsed, (c) => document.documentElement.toggleAttribute('data-sidebar-rail', c), { immediate: true });
