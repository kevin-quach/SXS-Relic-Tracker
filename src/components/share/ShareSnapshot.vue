<script setup>
/**
 * A shared relic collection, like an infographic, drawn only from a snapshot (buildSnapshot in core/share): who and
 * when, how complete it is, the base totals, then each region tracked with its relic series and every box in them
 * (collected ones lit with their stars, the rest dimmed). Everything shows at once; the only interaction is a box's
 * details (ShareBox). Nothing here reads the tracker.
 *   snapshot: from buildSnapshot
 */
import { computed } from 'vue';
import { QUALITY_COLORS, backgroundUrl, bannerPicture } from '../../data/index.js';
import { percent, starLabel } from '../../core/format.js';
import { nameColor, nameText } from '../relic-stats/row-names.js';
import QualityBadge from '../ui/QualityBadge.vue';
import ShareBox from './ShareBox.vue';
import ShareMeter from './ShareMeter.vue';

const props = defineProps({ snapshot: { type: Object, required: true } });

const date = computed(() =>
  props.snapshot.meta.date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
);
const seriesCount = computed(() => props.snapshot.regions.reduce((n, r) => n + r.series.filter((s) => s.released).length, 0));
const max = computed(() => props.snapshot.stars.length - 1);
// Collected relics by star level, for the star breakdown: "0★" … "5★", "Awakened".
const starRows = computed(() =>
  props.snapshot.stars.map((n, s) => ({
    s,
    label: s === max.value ? starLabel(s, max.value) : `${s}★`,
    n,
  })),
);
const banner = (r) => {
  const colors = r.regions.map((x) => x.color).filter(Boolean);
  return {
    pic: bannerPicture(r.regions),
    fill: colors.length > 1 ? `linear-gradient(90deg, ${colors.join(', ')})` : colors[0] || 'var(--color-raised)',
    name: r.regions.map((x) => x.name).join(' + '),
  };
};
const count = (t) => `${t.have} / ${t.total}`;
</script>

<template>
  <div class="space-y-5" data-share>
    <!-- Who, when, and how complete. -->
    <header class="card flex flex-wrap items-end gap-x-10 gap-y-5 p-5 sm:p-7" data-share-header>
      <div class="min-w-0 flex-1 basis-72">
        <p class="eyebrow mb-2">Shared relic collection</p>
        <h1 class="text-[30px] leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-[40px]" data-share-name>
          {{ snapshot.meta.name || 'Relic collection' }}
        </h1>
        <dl class="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <div v-if="snapshot.meta.server" class="flex gap-1.5">
            <dt class="text-muted">Server</dt>
            <dd class="font-semibold [overflow-wrap:anywhere]" data-share-server>{{ snapshot.meta.server }}</dd>
          </div>
          <div class="flex gap-1.5">
            <dt class="text-muted">Progress</dt>
            <dd class="font-semibold">{{ snapshot.progress }}</dd>
          </div>
          <div class="flex gap-1.5">
            <dt class="text-muted">Generated</dt>
            <dd class="font-semibold"><time :datetime="snapshot.meta.date.toISOString().slice(0, 10)" data-share-date>{{ date }}</time></dd>
          </div>
        </dl>
      </div>
      <div class="w-full sm:w-64" data-share-overall>
        <p class="flex items-baseline justify-between gap-3">
          <b class="font-display text-5xl font-semibold tabular-nums">{{ snapshot.overall.pct }}%</b>
          <span class="text-right text-sm text-muted">complete</span>
        </p>
        <ShareMeter class="mt-2" thick :have="snapshot.overall.have" :total="snapshot.overall.total" />
        <p class="mt-1.5 font-mono text-[11px] text-muted">
          {{ count(snapshot.overall) }} collected in {{ seriesCount }} relic series
        </p>
      </div>
    </header>

    <!-- At a glance: what's collected, by rarity and by stars. -->
    <div class="grid gap-5 sm:grid-cols-2">
      <section class="card p-5" aria-labelledby="share-collected">
        <h2 id="share-collected" class="eyebrow mb-4">Collected</h2>
        <ul class="space-y-3.5 text-sm">
          <li>
            <p class="mb-1 flex justify-between gap-3"><span class="font-semibold">Relics</span><span class="font-mono text-muted">{{ count(snapshot.relics) }}</span></p>
            <ShareMeter :have="snapshot.relics.have" :total="snapshot.relics.total" />
          </li>
          <li v-if="snapshot.sb">
            <p class="mb-1 flex justify-between gap-3"><span class="font-semibold">Set bonuses</span><span class="font-mono text-muted">{{ count(snapshot.sets) }}</span></p>
            <ShareMeter :have="snapshot.sets.have" :total="snapshot.sets.total" />
          </li>
          <li v-for="q in snapshot.byQuality" :key="q.quality">
            <p class="mb-1 flex items-center justify-between gap-3">
              <span class="flex items-center gap-2"><QualityBadge :quality="q.quality" /><span class="text-muted">relics</span></span>
              <span class="font-mono text-muted">{{ count(q) }}</span>
            </p>
            <ShareMeter :have="q.have" :total="q.total" :color="QUALITY_COLORS[q.quality]?.color" />
          </li>
        </ul>
      </section>
      <section class="card p-5" aria-labelledby="share-stars">
        <h2 id="share-stars" class="eyebrow mb-4">Stars on collected relics</h2>
        <ul class="space-y-2.5 text-sm" data-share-stars>
          <li v-for="r in starRows" :key="r.s" class="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-3">
            <span :class="r.s === max ? 'font-semibold' : 'text-muted'">{{ r.label }}</span>
            <ShareMeter :have="r.n" :total="snapshot.relics.have" :color="r.s === max ? 'var(--star-6)' : ''" />
            <span class="text-right font-mono tabular-nums">{{ r.n }}</span>
          </li>
        </ul>
      </section>
    </div>

    <!-- Base totals: at 0★, with what stars and awakening add in green, as in the tracker. -->
    <section class="card p-5" aria-labelledby="share-totals" data-share-totals>
      <h2 id="share-totals" class="eyebrow mb-1">Base totals</h2>
      <p class="mb-4 text-sm text-muted">Stats from what’s collected, at 0★; green is what stars and awakening add.</p>
      <ul class="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
        <li v-for="t in snapshot.totals" :key="t.key" class="min-w-0" :data-share-total="t.key">
          <p class="truncate text-[12.5px] font-semibold text-muted">{{ t.label }}</p>
          <p class="flex flex-wrap items-baseline gap-x-1.5">
            <b class="font-display text-xl font-semibold tabular-nums">{{ t.total > 0 ? percent(t.obtained) : '–' }}</b>
            <span v-if="t.bonus > 0.005" class="font-mono text-xs font-semibold text-good">+{{ percent(t.bonus) }}</span>
          </p>
          <p class="font-mono text-[11px] text-muted">{{ t.total > 0 ? `of ${percent(t.total)}` : 'no value' }}</p>
          <ShareMeter class="mt-1.5" :have="t.obtained" :total="t.total" />
        </li>
      </ul>
    </section>

    <!-- Each region tracked: its banner, then its relic series with every box. -->
    <section v-for="r in snapshot.regions" :key="r.key" class="card overflow-hidden" :data-share-region="r.key">
      <h2
        class="relative flex h-16 items-center gap-3 overflow-hidden px-4 sm:h-20 sm:px-6"
        :style="{ background: banner(r).fill }"
      >
        <img
          v-if="banner(r).pic"
          :src="backgroundUrl(banner(r).pic.background)"
          alt=""
          loading="lazy"
          class="absolute inset-0 size-full object-cover"
          :style="{ objectPosition: banner(r).pic.backgroundPosition || 'center' }"
        />
        <span v-if="banner(r).pic" aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(to_right,var(--color-image-shade),transparent_75%)]" />
        <span v-if="banner(r).pic" aria-hidden="true" class="absolute inset-0 bg-[linear-gradient(to_left,var(--color-image-shade),transparent_35%)]" />
        <span class="relative min-w-0 truncate text-xl tracking-tight text-on-image [text-shadow:0_1px_3px_var(--color-image-wash)] sm:text-[1.6rem]">{{ banner(r).name }}</span>
        <span class="relative ml-auto shrink-0 font-mono text-sm font-semibold text-on-image [text-shadow:0_1px_3px_var(--color-image-wash)]">
          {{ r.pct }}%<span class="sr-only"> complete</span>
        </span>
      </h2>
      <!-- From 1024px: a region's relic series side by side, three to a row when it has three (a region has at most
           three), else two (a lone last one spanning the row). -->
      <div class="grid gap-px bg-line" :class="r.series.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'">
        <article
          v-for="s in r.series"
          :key="s.id"
          class="p-4 sm:p-5"
          :class="[r.series.length !== 3 && 'lg:last:odd:col-span-2', s.released ? 'bg-surface' : 'bg-raised']"
          :data-share-series="s.id"
          :data-unreleased="!s.released || null"
        >
          <!-- Not reached on the sharer's server yet: greyed out, its name and a note, no boxes. -->
          <template v-if="!s.released">
            <h3 class="font-display text-lg leading-tight font-semibold text-muted">{{ s.name }}</h3>
            <p class="mt-1 text-sm text-muted">Not released yet</p>
          </template>
          <template v-else>
          <div class="mb-1 flex items-baseline justify-between gap-3">
            <h3 class="font-display text-lg leading-tight font-semibold">{{ s.name }}</h3>
            <span class="shrink-0 font-mono text-xs text-muted" data-share-count>{{ count(s) }}</span>
          </div>
          <ShareMeter class="mb-4" :have="s.have" :total="s.total" />
          <div v-for="(g, i) in s.groups" :key="g.quality" :class="i && 'mt-3'">
            <p class="mb-1.5 text-[11px]!" :class="nameText" :style="nameColor(g.quality)">{{ g.quality }}</p>
            <div class="flex flex-wrap gap-1.5">
              <ShareBox v-for="b in g.relics" :key="b.key" :box="b" />
              <span v-if="g.relics.length && g.sets.length" class="mx-1 w-px self-stretch bg-line" aria-hidden="true" />
              <ShareBox v-for="b in g.sets" :key="b.key" :box="b" />
            </div>
          </div>
          </template>
        </article>
      </div>
    </section>
  </div>
</template>
