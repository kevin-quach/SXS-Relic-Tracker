/**
 * Where progress is saved. The store only talks to this interface, so moving to a server is a
 * matter of writing another adapter (for example one that fetches /api/progress) and returning
 * it from createStorage().
 *
 * @typedef {Object} StorageAdapter
 * @property {string} label   shown in the save status, e.g. "this browser"
 * @property {() => Promise<import('../model.js').TrackerState | null>} load   null when nothing is saved
 * @property {(state: import('../model.js').TrackerState) => Promise<void>} save   rejects when saving failed
 */
import { createLocalStorage } from './local.js';

/** @returns {StorageAdapter} */
export const createStorage = (data) => createLocalStorage(data);
