/**
 * Every key this site stores in the browser (localStorage and sessionStorage) starts with "relic-", so it can't
 * clash with another site on the same address, e.g. other GitHub Pages projects under the same user.github.io.
 * Always name keys through this. index.html reads the theme key (relic-theme) directly, before the page loads.
 */
export const STORAGE_PREFIX = 'relic-';
export const storageKey = (name) => `${STORAGE_PREFIX}${name}`;
