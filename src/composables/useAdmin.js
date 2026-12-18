import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ADMIN_PASSWORD_SHA256 } from '../admin.config.js';
import { storageKey } from '../core/storage/keys.js';

/**
 * Admin access: unlocked with the password, for the rest of this browser tab (sessionStorage).
 * `active` is true on the admin page once unlocked: only then are Settings shown.
 */
const KEY = storageKey('admin-unlocked');
const unlocked = ref(sessionStorage.getItem(KEY) === '1');

async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** @returns {Promise<boolean>} whether the password was right */
async function unlock(password) {
  if (!crypto?.subtle) throw new Error('This page needs https (or localhost) to check the password.');
  const ok = (await sha256(password)) === ADMIN_PASSWORD_SHA256;
  if (ok) {
    unlocked.value = true;
    sessionStorage.setItem(KEY, '1');
  }
  return ok;
}

function lock() {
  unlocked.value = false;
  sessionStorage.removeItem(KEY);
}

export function useAdmin() {
  const route = useRoute();
  const onAdminPage = computed(() => !!route.meta.admin);
  return { unlocked, onAdminPage, active: computed(() => onAdminPage.value && unlocked.value), unlock, lock };
}
