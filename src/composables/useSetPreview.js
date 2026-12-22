/**
 * While a mouse hovers a set bonus, the set's other bonuses that a click on it would change too: a click collects
 * its lower bonuses not collected yet (collecting Awakened collects 3-star and Complete set), or takes back its
 * higher ones collected (taking back Complete set takes back 3-star and Awakened): setTiers in core/model.js. Collecting
 * also raises the set's relics to the stars it needs (relicRaise), so those relics that would change are outlined too.
 * Their boxes (RelicTick) get a light outline, so it's clear what the click will do. A collected bonus of a set that
 * follows its relics can't be taken back by a click, so it previews nothing. One hovered box for the whole page: the boxes share this state.
 */
import { computed, ref } from 'vue';
import { followsRelics, relicRaise, setOfBox, setTiers } from '../core/model.js';
import { useTrackerStore } from '../stores/tracker.js';

const hovered = ref(null); // the tick key under the mouse, or null
let affected = null; // computed Set of tick keys, made once with the store

export function useSetPreview() {
  const store = useTrackerStore();
  affected ??= computed(() => {
    const key = hovered.value;
    if (!key) return null;
    const { below, above } = setTiers(store.data, key);
    if (!below.length && !above.length) return null;
    if (store.isTicked(key) && followsRelics(store.data, setOfBox(store.data, key))) return null;
    // Collecting: the lower bonuses, and the set's relics it raises to the stars it needs (relicRaise, as the
    // store's setTick does). Taking back: the higher bonuses collected.
    const keys = store.isTicked(key)
      ? above.filter((k) => store.isTicked(k))
      : [...below.filter((k) => !store.isTicked(k)), ...relicRaise(store.data, store.state, key).map((r) => r.key)];
    return keys.length ? new Set(keys) : null;
  });
  return {
    enter: (key) => (hovered.value = key),
    leave: (key) => hovered.value === key && (hovered.value = null),
    isAffected: (key) => !!affected.value?.has(key),
  };
}
