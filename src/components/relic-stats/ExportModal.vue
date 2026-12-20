<script setup>
/**
 * Export / import as a centred modal: copy your progress code, or paste one to load it. Loading over progress
 * you already have asks first, right there: a warning under the code, and Load code becomes Cancel / Go ahead!
 * A finished import closes the modal and shows an "Import Complete" toast. At the bottom, apart from the rest (it's
 * rare and can't be undone), Start over: Reset progress opens its confirmation (ResetModal) in place of this modal.
 */
import { ref, watch } from 'vue';
import BaseButton from '../ui/BaseButton.vue';
import CenterModal from '../ui/CenterModal.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { PREFIX } from '../../core/codec.js';
import { useToast } from '../../composables/useToast.js';
import { startRegionsText } from './reset.js';

const store = useTrackerStore();
const { toast } = useToast();
const out = ref(null);
const input = ref('');
const copyMsg = ref('');
const DEFAULT_LOAD_MSG = 'Replaces what you have collected and your settings.';
const loadMsg = ref(DEFAULT_LOAD_MSG);
// A checked code waiting for "Go ahead!" (only when it would replace progress you have), or null.
const pending = ref(null);

// Each time it opens, start without the last time's messages.
watch(
  () => store.exportOpen,
  (open) => {
    if (!open) return;
    copyMsg.value = '';
    loadMsg.value = DEFAULT_LOAD_MSG;
    pending.value = null;
  },
);
// Editing the code takes back a question about the old one.
watch(input, () => (pending.value = null));

async function copy() {
  try {
    await navigator.clipboard.writeText(store.exportCode);
    copyMsg.value = 'Copied.';
  } catch {
    out.value.focus();
    out.value.select();
    copyMsg.value = 'Press Ctrl+C or Cmd+C to copy.';
  }
}

function load() {
  const res = store.checkCode(input.value);
  if (!res.ok) return (loadMsg.value = res.message);
  if (store.hasTicks) pending.value = res.code;
  else apply(res.code);
}
function apply(code) {
  pending.value = null;
  const detail = store.loadCode(code);
  input.value = '';
  store.exportOpen = false;
  toast({ title: 'Import Complete', detail });
}
function cancel() {
  pending.value = null;
  loadMsg.value = 'Nothing was changed.';
}

function startOver() {
  store.exportOpen = false;
  store.resetOpen = true;
}

const field =
  'field mb-3 block w-full resize-y font-mono text-[13px] leading-snug [overflow-wrap:anywhere]';
</script>

<template>
  <CenterModal v-model:open="store.exportOpen" title="Export / import">
    <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-8 gap-y-5">
      <div>
        <label for="code-out" class="eyebrow mb-2 block">Your progress code</label>
        <textarea id="code-out" ref="out" :value="store.exportCode" readonly rows="3" spellcheck="false" :class="field" @click="out.select()" />
        <div class="flex flex-wrap items-center gap-3">
          <BaseButton variant="primary" @click="copy">Copy code</BaseButton>
          <span role="status" class="text-sm text-muted">{{ copyMsg }}</span>
        </div>
      </div>
      <div>
        <label for="code-in" class="eyebrow mb-2 block">Load a saved code</label>
        <textarea
          id="code-in"
          v-model="input"
          rows="3"
          spellcheck="false"
          autocomplete="off"
          :placeholder="`Paste a code that starts with ${PREFIX}`"
          :class="field"
        />
        <p
          v-if="pending"
          role="alert"
          class="mb-3 flex gap-2 rounded-ctl border border-warn/40 bg-warn-wash px-3 py-2 text-sm text-warn"
        >
          <FaIcon icon="triangle-exclamation" class="mt-0.5 shrink-0" />
          <span>This replaces what you have collected, your stars and your settings with the ones in this code. It can’t be undone.</span>
        </p>
        <div class="flex flex-wrap items-center gap-3">
          <template v-if="pending">
            <BaseButton @click="cancel">Cancel</BaseButton>
            <BaseButton variant="danger" @click="apply(pending)">Go ahead!</BaseButton>
          </template>
          <template v-else>
            <BaseButton variant="primary" @click="load">Load code</BaseButton>
            <span role="status" class="text-sm text-muted">{{ loadMsg }}</span>
          </template>
        </div>
      </div>
    </div>
    <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-4" data-start-over>
      <div class="min-w-0 flex-1 basis-60">
        <h3 class="eyebrow mb-1">Start over</h3>
        <p class="text-sm text-muted">
          Back to a fresh server: nothing collected{{ startRegionsText ? `, only ${startRegionsText} on` : '' }}. Export a code first to keep a copy.
        </p>
      </div>
      <BaseButton variant="danger" icon="rotate-left" :disabled="!store.canReset" data-reset-progress @click="startOver">Reset progress</BaseButton>
    </div>
  </CenterModal>
</template>
