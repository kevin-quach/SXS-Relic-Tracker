<script setup>
/** The floating details card for the relic or set under the pointer. Place once per page. */
import { computed, nextTick, ref, watch } from 'vue';
import { data, relicIcon } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';

const { tip } = useRelicTip();
const card = ref(null);
const pos = ref({ left: 0, top: 0 });

const QUALITY = { Mythic: 'text-mythic', Legendary: 'text-legendary' };
const item = computed(() => tip.value?.item);
const relicName = (id) => data.relics.relics[id]?.name ?? '';

// Above the box if it fits, otherwise below; kept inside the window.
watch(tip, async (t) => {
  if (!t) return;
  await nextTick();
  const el = card.value;
  if (!el) return;
  const gap = 8;
  const { width, height } = el.getBoundingClientRect();
  const left = Math.min(Math.max(gap, t.rect.left + t.rect.width / 2 - width / 2), window.innerWidth - width - gap);
  const above = t.rect.top - height - gap;
  pos.value = { left, top: above >= gap ? above : t.rect.bottom + gap };
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="item"
      ref="card"
      role="tooltip"
      class="pointer-events-none fixed z-50 w-72 max-w-[calc(100vw-16px)] rounded-xl border border-line bg-surface p-3 text-sm text-ink shadow-card"
      :style="{ left: `${pos.left}px`, top: `${pos.top}px` }"
    >
      <template v-if="item.kind === 'relic'">
        <div class="flex gap-3">
          <img :src="relicIcon(item.id)" alt="" width="64" height="55" class="h-12 w-14 shrink-0 object-contain" />
          <div class="min-w-0">
            <p class="font-display text-base leading-tight font-semibold">{{ item.relic.name }}</p>
            <p class="mt-0.5 text-xs font-semibold" :class="QUALITY[item.relic.quality]">
              {{ item.relic.quality }} · {{ item.relic.element }}
            </p>
          </div>
        </div>
        <dl class="mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
          <dt class="text-muted">Effect</dt>
          <dd class="font-semibold">{{ item.relic.effect }}</dd>
          <template v-if="item.relic.elementStat">
            <dt class="text-muted">Element</dt>
            <dd>{{ item.relic.elementStat }}</dd>
          </template>
          <template v-if="item.relic.set">
            <dt class="text-muted">Set</dt>
            <dd>{{ item.relic.set }}</dd>
          </template>
          <template v-if="item.relic.from">
            <dt class="text-muted">From</dt>
            <dd>{{ item.relic.from }}</dd>
          </template>
        </dl>
        <p class="mt-2 text-xs text-faint">Values at level 1, no stars.</p>
      </template>

      <template v-else>
        <p class="font-display text-base leading-tight font-semibold">{{ item.set.name }}</p>
        <p class="mt-0.5 text-xs font-semibold" :class="QUALITY[item.set.quality]">
          {{ item.set.quality }} set · {{ item.set.element }}
        </p>
        <ul class="mt-2.5 grid grid-cols-2 gap-x-2 gap-y-1.5">
          <li v-for="id in item.set.relics" :key="id" class="flex min-w-0 items-center gap-1.5 text-xs">
            <img :src="relicIcon(id)" alt="" width="64" height="55" class="h-6 w-7 shrink-0 object-contain" />
            <span class="truncate">{{ relicName(id) }}</span>
          </li>
        </ul>
        <dl class="mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
          <template v-for="b in item.set.bonuses" :key="b.label">
            <dt :class="b.label === tip.row.label ? 'font-semibold text-gold' : 'text-muted'">{{ b.label }}</dt>
            <dd :class="{ 'font-semibold text-gold': b.label === tip.row.label }">{{ b.effect }}</dd>
          </template>
        </dl>
      </template>
    </div>
  </Teleport>
</template>
