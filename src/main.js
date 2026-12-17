import { createApp } from 'vue';
import { createPinia } from 'pinia';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/500.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import '@fontsource/spectral/600.css';
import '@fontsource/spectral/600-italic.css';
import '@fontsource/ibm-plex-mono/500.css';
import './css/app.css';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import './icons.js';
import App from './App.vue';
import { router } from './router.js';
import { useTrackerStore } from './stores/tracker.js';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.component('FaIcon', FontAwesomeIcon);

// Load saved progress before the first render, so the page never flashes empty.
useTrackerStore()
  .init()
  .finally(() => app.mount('#app'));
