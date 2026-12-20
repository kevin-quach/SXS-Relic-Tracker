import { data, listText } from "../../data/index.js";

/** "Verdantglade and Cinder Ridge": the start regions from defaults.json, or '' when there are none. */
export const startRegionsText = listText(
  (data.defaults.startRegions || []).map(
    (id) => data.regionById[id]?.name ?? id,
  ),
);
