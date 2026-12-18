<script setup>
/**
 * The password prompt on the admin page. Closing it without the password leaves the admin page.
 */
import { computed, nextTick, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import CenterModal from '../ui/CenterModal.vue';
import BaseButton from '../ui/BaseButton.vue';
import { useAdmin } from '../../composables/useAdmin.js';

const emit = defineEmits(['unlocked']);
const router = useRouter();
const { onAdminPage, unlocked, unlock } = useAdmin();

const password = ref('');
const error = ref('');
const busy = ref(false);
const field = ref(null);

const open = computed({
  get: () => onAdminPage.value && !unlocked.value,
  // Closed without unlocking (Escape, ×, backdrop): back to the tracker.
  set: (v) => !v && !unlocked.value && router.replace('/'),
});
watch(open, async (v) => {
  password.value = '';
  error.value = '';
  if (v) {
    await nextTick();
    field.value?.focus();
  }
}, { immediate: true });

async function submit() {
  if (busy.value) return;
  busy.value = true;
  try {
    if (await unlock(password.value)) emit('unlocked');
    else {
      error.value = 'Wrong password.';
      password.value = '';
      field.value?.focus();
    }
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <CenterModal v-model:open="open" title="Admin" size="sm">
    <form @submit.prevent="submit">
      <label for="admin-password" class="eyebrow mb-2 block">Password</label>
      <input
        id="admin-password"
        ref="field"
        v-model="password"
        type="password"
        autocomplete="current-password"
        class="block w-full rounded-ctl border border-line bg-raised px-3 py-2 text-ink focus:border-accent-rail focus:outline-none"
        :aria-invalid="error ? 'true' : undefined"
        aria-describedby="admin-error"
      />
      <p id="admin-error" role="alert" class="mt-2 min-h-5 text-sm text-warn">{{ error }}</p>
      <div class="mt-2 flex justify-end gap-2">
        <BaseButton @click="open = false">Cancel</BaseButton>
        <BaseButton type="submit" variant="primary" :disabled="busy || !password">Unlock</BaseButton>
      </div>
    </form>
  </CenterModal>
</template>
