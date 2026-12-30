import { useTrackerStore } from '../stores/tracker.js';
import { provideTrackerView } from './useTrackerView.js';

/**
 * The Collection Tracker's view of your collection, for the relic details components (StarRating): its keys are relic
 * ids, not box keys. A relic with a box in the Special Stat Summary is that box (the same stars on both pages); any
 * other is the store's `r` (relicCollected, relicStar, setRelicStar, setRelicCollected in stores/tracker.js).
 * Provides it to the component's children and returns it.
 * @returns {import('./useTrackerView.js').TrackerView}
 */
export function useStarView() {
  const store = useTrackerStore();
  const view = {
    get data() {
      return store.data;
    },
    readonly: false,
    setBonuses: false,
    isTicked: store.relicCollected,
    star: store.relicStar,
    rate: () => null,
    valueAt: () => 0,
    setTick: store.setRelicCollected,
    setStar: store.setRelicStar,
  };
  provideTrackerView(view);
  return view;
}
