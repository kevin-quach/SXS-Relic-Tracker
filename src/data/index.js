/**
 * Loads the JSON data files and builds lookups.
 *
 * Everything the tracker knows about the game lives in this folder:
 *   stats.json        the stat columns, in display order
 *   row-types.json    the kinds of row a series can have (mythic, legendary, set bonuses), in display order
 *   defaults.json     what a new visitor starts with: settings and the default % each relic / set bonus adds
 *   regions.json      the regions series belong to, with a heading icon (a Font Awesome name, see src/icons.js)
 *   series.json       every relic series: its region(s), which rows it shows, how many boxes each cell has
 *
 * @typedef {{ key: string, label: string }} Stat
 * @typedef {{ key: string, label: string, fullName: string, kind: 'relic'|'set', tone: string, valueLabel?: string }} RowType
 * @typedef {{ id: string, name: string, icon: string, color: string }} Region
 * @typedef {{ id: string, name: string, region: string|string[], note?: string, color: string, rows: string[], counts: Record<string, Record<string, number>> }} Series
 * @typedef {{ relic: Record<string, Record<string, number|null>>, set: Record<string, number|null> }} StatValues
 * @typedef {{ setBonuses: boolean, excludedSeries: string[], missingOnly: boolean, editMode: boolean, statValues: StatValues }} Defaults
 * @typedef {{ stats: Stat[], rowTypes: RowType[], defaults: Defaults, values: StatValues, series: Series[], regions: Region[], regionById: Record<string, Region>, rowType: Record<string, RowType>, seriesById: Record<string, Series> }} TrackerData
 */
import stats from './stats.json';
import rowTypes from './row-types.json';
import defaults from './defaults.json';
import series from './series.json';
import regions from './regions.json';

/**
 * Builds the lookup tables for a data set. Exported so tests can build one from fixtures.
 * @returns {TrackerData}
 */
export function buildData({ stats, rowTypes, defaults, series, regions = [] }) {
  return {
    stats,
    rowTypes,
    defaults,
    values: defaults.statValues,
    series,
    regions,
    regionById: Object.fromEntries(regions.map((r) => [r.id, r])),
    rowType: Object.fromEntries(rowTypes.map((r) => [r.key, r])),
    seriesById: Object.fromEntries(series.map((s) => [s.id, s])),
  };
}

export const data = buildData({ stats, rowTypes, defaults, series, regions });
export default data;

/** The region objects of a series (a shared series has more than one). */
export const regionsOf = (d, series) =>
  [].concat(series.region || []).map((id) => d.regionById[id]).filter(Boolean);

/** "Verdantglade + Cinder Ridge" */
export const regionLabel = (d, series) => regionsOf(d, series).map((r) => r.name).join(' + ');
