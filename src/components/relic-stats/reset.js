import { data } from '../../data/index.js';

/** "Verdantglade and Cinder Ridge": the start regions from defaults.json, or '' when there are none. */
export const startRegionsText = (data.defaults.startRegions || [])
  .map((id) => data.regionById[id]?.name ?? id)
  .join(' and ')
  .replace(/ and (?=.* and )/g, ', ');

/** The question asked before Reset (toolbar and quick toolbar) goes back to the start. */
export const confirmReset = () =>
  window.confirm(
    `Reset to a fresh start? This clears every tick and star, turns set bonuses on, and ${
      startRegionsText ? `leaves only ${startRegionsText} switched on and shown` : 'switches every relic series on'
    }, like on a new server. It can’t be undone; export a code first to keep a copy.`,
  );
