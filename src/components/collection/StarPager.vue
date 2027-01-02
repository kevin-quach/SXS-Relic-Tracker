<script setup>
/**
 * The Collection Tracker's pages: "Showing 1–50 of 1,393", Previous / Next, the page numbers (the first, the last and
 * two either side of this one, with … between: pageList) and how many relics a page holds. There's one above the table
 * and one under it (`place`), so the next page is at hand either end (bulk edit pages through a lot); the top one has
 * no Per page, and only the bottom one is announced when it changes.
 */
import { computed } from 'vue';
import NativeSelect from '../ui/NativeSelect.vue';
import { hasTouch } from '../../composables/media.js';
import { pageList } from '../../core/collection/table.js';

const props = defineProps({
  info: { type: Object, required: true }, // pageOf(): { page, pages, from, to, total }
  place: { type: String, default: 'bottom' }, // 'top' (above the table) or 'bottom'
});
const size = defineModel('size', { type: Number, required: true });
const emit = defineEmits(['page']);

/** Page sizes offered. */
const SIZES = [25, 50, 100];
const sizeModel = computed({ get: () => String(size.value), set: (v) => (size.value = +v) });
const n = (x) => x.toLocaleString('en-US');
const pages = computed(() => pageList(props.info.page, props.info.pages));
const btn =
  'flex h-9 min-w-9 items-center justify-center rounded-ctl border px-2 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-40 pointer-coarse:h-11 pointer-coarse:min-w-11';
const idle = 'border-line text-muted hover:enabled:border-muted hover:enabled:text-ink';
</script>

<template>
  <nav
    class="flex flex-wrap items-center justify-between gap-3"
    :aria-label="place === 'top' ? 'Pages (top)' : 'Pages'"
    :data-star-pager="place"
  >
    <p class="text-sm text-muted" :aria-live="place === 'top' ? undefined : 'polite'">
      <template v-if="info.total">Showing {{ n(info.from) }}–{{ n(info.to) }} of {{ n(info.total) }}</template>
      <template v-else>No relics to show</template>
    </p>
    <div class="flex flex-wrap items-center gap-1.5">
      <button type="button" :class="[btn, idle]" :disabled="info.page <= 1" aria-label="Previous page" @click="emit('page', info.page - 1)">
        <FaIcon icon="chevron-left" />
      </button>
      <template v-for="(p, i) in pages" :key="p ?? `gap-${i}`">
        <span v-if="p === null" class="px-1 text-muted" aria-hidden="true">…</span>
        <button
          v-else
          type="button"
          :class="[btn, p === info.page ? 'pressed' : idle]"
          :aria-current="p === info.page ? 'page' : undefined"
          :aria-label="`Page ${p}`"
          :data-page="p"
          @click="emit('page', p)"
        >
          {{ p }}
        </button>
      </template>
      <button type="button" :class="[btn, idle]" :disabled="info.page >= info.pages" aria-label="Next page" @click="emit('page', info.page + 1)">
        <FaIcon icon="chevron-right" />
      </button>
    </div>
    <label v-if="place !== 'top'" class="flex items-center gap-2 text-sm text-muted">
      Per page
      <NativeSelect v-model="sizeModel" :size="hasTouch ? 'lg' : 'md'" class="w-20" data-page-size>
        <option v-for="s in SIZES" :key="s" :value="String(s)">{{ s }}</option>
      </NativeSelect>
    </label>
  </nav>
</template>
