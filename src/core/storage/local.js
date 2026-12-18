/** Saves progress in this browser's localStorage. */
import { deserialize, serialize } from '../state.js';
import { storageKey } from './keys.js';

export const STORAGE_KEY = storageKey('tracker'); // relic-tracker

/** @returns {import('./index.js').StorageAdapter} */
export function createLocalStorage(data, key = STORAGE_KEY) {
  return {
    label: 'this browser',
    async load() {
      try {
        const raw = localStorage.getItem(key);
        return raw ? deserialize(data, JSON.parse(raw)) : null;
      } catch {
        return null;
      }
    },
    async save(state) {
      localStorage.setItem(key, JSON.stringify(serialize(state)));
    },
  };
}
