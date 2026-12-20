import { createApp } from 'vue';
import { createPinia } from 'pinia';
import 'unfonts.css'; // @font-face rules for the fonts (vite.config.js: Unfonts), preloaded in <head>
import './css/app.css';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import './icons.js';
import App from './App.vue';
import { router } from './router.js';
import { useTrackerStore } from './stores/tracker.js';
import { blockContextMenu } from './composables/useContextMenu.js';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.component('FaIcon', FontAwesomeIcon);
blockContextMenu(); // right-click is the relic boxes' (one star back); the menu stays on fields, links and selections

// Load saved progress before the first render, so the page never flashes empty.
useTrackerStore()
  .init()
  .finally(() => app.mount('#app'));
