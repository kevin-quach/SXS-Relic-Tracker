<script setup>
/**
 * Share (a Progress action): a link to a read-only page of your collection (SharePage), to show others. Asks for a
 * name and a server, both optional and remembered in this browser, and says what the link will show. The link
 * holds the collection as it is now and today's date (encodeShare): it doesn't follow later changes, so it can be
 * made again any time. Copy link copies it (a toast says so); Open shows it in a new tab.
 */
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import BaseButton from '../ui/BaseButton.vue';
import CenterModal from '../ui/CenterModal.vue';
import { useTrackerStore } from '../../stores/tracker.js';
import { usePersistentRef } from '../../composables/usePersistentRef.js';
import { useToast } from '../../composables/useToast.js';
import { NAME_MAX, SERVER_MAX, clip, encodeShare } from '../../core/share/codec.js';
import { buildSnapshot } from '../../core/share/snapshot.js';

const store = useTrackerStore();
const router = useRouter();
const { toast } = useToast();
const name = usePersistentRef('share-name', '');
const server = usePersistentRef('share-server', '');
const linkField = ref(null);
const copyMsg = ref('');
watch(
  () => store.shareOpen,
  (open) => open && (copyMsg.value = ''),
);

const meta = () => ({ name: clip(name.value, NAME_MAX), server: clip(server.value, SERVER_MAX), date: new Date() });
// Only worked out while the modal is open.
const summary = computed(() => {
  if (!store.shareOpen) return null;
  const s = buildSnapshot(store.data, store.state, meta());
  const series = s.regions.reduce((n, r) => n + r.series.filter((x) => x.released).length, 0);
  return `${s.overall.pct}% complete: ${series} relic series in ${s.regions.length} region${s.regions.length === 1 ? '' : 's'}.`;
});
const link = computed(() => {
  if (!store.shareOpen) return '';
  const href = router.resolve({ name: 'share', params: { code: encodeShare(store.data, store.state, meta()) } }).href;
  return new URL(href, window.location.href).href;
});

async function copy() {
  try {
    await navigator.clipboard.writeText(link.value);
    copyMsg.value = '';
    toast({ title: 'Link copied', detail: 'Paste it anywhere to share your collection.' });
  } catch {
    linkField.value.focus();
    linkField.value.select();
    copyMsg.value = 'Press Ctrl+C or Cmd+C to copy.';
  }
}
const open = () => window.open(link.value, '_blank', 'noopener');
</script>

<template>
  <CenterModal v-model:open="store.shareOpen" title="Share your collection" size="sm" data-share-modal>
    <p class="mb-4 text-sm text-muted">
      A read-only page of what you’ve collected, your stars and base totals, for the regions you track. Others can look
      at each relic, but can’t change anything.
    </p>
    <label for="share-name" class="eyebrow mb-1.5 block">Name <span class="normal-case tracking-normal">(optional)</span></label>
    <input id="share-name" v-model="name" type="text" :maxlength="NAME_MAX" autocomplete="nickname" class="field mb-4 block w-full" />
    <label for="share-server" class="eyebrow mb-1.5 block">Server <span class="normal-case tracking-normal">(optional)</span></label>
    <input id="share-server" v-model="server" type="text" :maxlength="SERVER_MAX" autocomplete="off" class="field mb-4 block w-full" />
    <p class="mb-3 text-sm" data-share-summary>{{ summary }}</p>
    <label for="share-link" class="sr-only">Share link</label>
    <input
      id="share-link"
      ref="linkField"
      :value="link"
      readonly
      class="field mb-3 block w-full truncate font-mono text-[12px]"
      data-share-link
      @click="linkField.select()"
    />
    <div class="flex flex-wrap items-center gap-3">
      <BaseButton variant="primary" icon="link" data-share-copy @click="copy">Copy link</BaseButton>
      <BaseButton icon="arrow-up-right-from-square" data-share-open @click="open">Open</BaseButton>
      <span role="status" class="text-sm text-muted">{{ copyMsg }}</span>
    </div>
    <p class="mt-4 text-xs text-muted">The link shows your collection as it is now; make a new one after you collect more.</p>
  </CenterModal>
</template>
