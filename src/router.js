/**
 * Pages and the main navigation.
 *
 * To add a page: create it in src/pages/, then add a route here. Every route with `meta.nav`
 * appears in the navigation (the sidebar, and the menu below lg), in this order, with `meta.icon` (icons.js). `meta.wip: true` shows a "WIP" badge next to it. `meta.settings: true`
 * marks a page with the tracker's Settings drawer: on phones, the header shows a gear for it.
 *
 * Hash URLs (/#/collection) are used so the built site works on any static host without server setup.
 */
import { createRouter, createWebHashHistory } from 'vue-router';
import RelicStatsPage from './pages/RelicStatsPage.vue';
import { ADMIN_PATH } from './admin.config.js';

export const SITE_NAME = 'Relic Tools';

export const routes = [
  { path: '/', redirect: '/stats' },
  {
    path: '/collection',
    name: 'collection',
    component: () => import('./pages/CollectionPage.vue'),
    meta: { nav: 'Collection Tracker', icon: 'star', title: 'Collection Tracker' },
  },
  { path: '/stars', redirect: '/collection' },
  {
    path: '/stats',
    name: 'relic-stats',
    component: RelicStatsPage,
    meta: { nav: 'Special Stat Summary', icon: 'chart-simple', title: 'Special Stat Summary', settings: true },
  },
  // The same page with Settings, after a password (see admin.config.js). Not in the navigation.
  {
    path: ADMIN_PATH,
    name: 'admin',
    component: RelicStatsPage,
    meta: { title: 'Admin', admin: true, settings: true },
  },
  // A shared relic collection, read-only (the tracker's Share makes the link). Not in the navigation.
  {
    path: '/share/:code',
    name: 'share',
    component: () => import('./pages/SharePage.vue'),
    meta: { title: 'Shared relic collection' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/stats' },
];

/** The pages in the navigation (the sidebar, and the menu below lg), in order. */
export const navLinks = routes.filter((r) => r.meta?.nav);

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · ${SITE_NAME}` : SITE_NAME;
});
