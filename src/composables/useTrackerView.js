import { inject, provide } from 'vue';
import { useTrackerStore } from '../stores/tracker.js';
import { rate, starMultiplier, starOf } from '../core/model.js';

/**
 * What the relic details (RelicTipContent, RelicDetails, SetDetails, StarRating) read a collection through, so the
 * same components show the tracker's own progress or someone's shared collection (the share page), read-only.
 * The one interface between the tracker and Share: keep it small.
 *
 * @typedef {Object} TrackerView
 * @property {import('../data/index.js').TrackerData} data
 * @property {(key: string) => boolean} isTicked   whether a box is collected
 * @property {(key: string) => number} star   a collected relic's star level (0 for none)
 * @property {(row: string, stat: string) => number|null} rate   the % one box of a row adds to a stat, at 0★
 * @property {(row: string, stat: string, star: number) => number} valueAt   the same at a star level
 * @property {boolean} readonly   nothing can be changed: no Collect button, stars only shown
 * @property {boolean} setBonuses   whether set bonuses count (off: Relics only, and set info is left out)
 * @property {(key: string, on: boolean) => void} [setTick]
 * @property {(key: string, star: number) => void} [setStar]
 */

const KEY = Symbol('tracker-view');

/** A read-only view of a collection (a tracker state, e.g. from decodeShare). */
export function readonlyView(data, state) {
  return {
    data,
    readonly: true,
    setBonuses: !!state.sb,
    isTicked: (key) => !!state.on[key],
    star: (key) => starOf(data, state, key),
    rate: (row, stat) => rate(data, state, row, stat),
    valueAt: (row, stat, s) => (rate(data, state, row, stat) ?? 0) * starMultiplier(data, s),
  };
}

/** Shows the relic details inside this component through `view` instead of the tracker. */
export const provideTrackerView = (view) => provide(KEY, view);

/** The collection the relic details show: the one provided (provideTrackerView), else the tracker's own. @returns {TrackerView} */
export function useTrackerView() {
  const view = inject(KEY, null);
  if (view) return view;
  const store = useTrackerStore();
  return {
    get data() {
      return store.data;
    },
    readonly: false,
    get setBonuses() {
      return store.state.sb;
    },
    isTicked: store.isTicked,
    star: store.star,
    rate: store.rate,
    valueAt: store.valueAt,
    setTick: store.setTick,
    setStar: store.setStar,
  };
}
