<script setup>
import { ref } from 'vue';
import BaseButton from '../ui/BaseButton.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { PREFIX } from '../../core/codec.js';

const store = useTrackerStore();
const out = ref(null);
const input = ref('');
const copyMsg = ref('');
const loadMsg = ref('Replaces the current ticks and settings.');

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
  const res = store.importCode(input.value, () =>
    window.confirm('Loading this code replaces your current ticks and stars. This can’t be undone. Continue?'),
  );
  loadMsg.value = res.message;
  if (res.ok) input.value = '';
}

const field =
  'mb-3 block w-full resize-y rounded-lg border border-line bg-raised px-3 py-2 font-mono text-[13px] leading-snug text-ink [overflow-wrap:anywhere] focus:border-accent-rail focus:outline-none';
</script>

<template>
  <section class="card mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-x-8 gap-y-5 p-5">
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
      <div class="flex flex-wrap items-center gap-3">
        <BaseButton variant="primary" @click="load">Load code</BaseButton>
        <span role="status" class="text-sm text-muted">{{ loadMsg }}</span>
      </div>
    </div>
  </section>
</template>
