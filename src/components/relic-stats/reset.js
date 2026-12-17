import { data } from '../../data/index.js';

/** "Verdantglade and Cinder Ridge": the start regions from defaults.json, or '' when there are none. */
export const startRegionsText = (data.defaults.startRegions || [])
  .map((id) => data.regionById[id]?.name ?? id)
  .join(' and ')
  .replace(/ and (?=.* and )/g, ', ');
