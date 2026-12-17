/**
 * Pages and the main navigation.
 *
 * To add a page: create it in src/pages/, then add a route here. Every route with `meta.nav`
 * appears in the top navigation, in this order. `meta.wip: true` shows a "WIP" badge next to it.
 *
 * Hash URLs (/#/stars) are used so the built site works on any static host without server setup.
 */
import { createRouter, createWebHashHistory } from 'vue-router';
import RelicStatsPage from './pages/RelicStatsPage.vue';

export const SITE_NAME = 'Relic Tools';

export const routes = [
  { path: '/', redirect: '/stats' },
  {
    path: '/stats',
    name: 'relic-stats',
    component: RelicStatsPage,
    meta: { nav: 'Relic Special Stat Tracker', title: 'Relic Special Stat Tracker' },
  },
  {
    path: '/stars',
    name: 'relic-stars',
    component: () => import('./pages/RelicStarsPage.vue'),
    meta: { nav: 'Relic Star Tracker', title: 'Relic Star Tracker', wip: true },
  },
  { path: '/:pathMatch(.*)*', redirect: '/stats' },
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} · ${SITE_NAME}` : SITE_NAME;
});
