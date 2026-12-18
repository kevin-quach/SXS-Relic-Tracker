<script setup>
/**
 * The details card for the relic or set under the pointer (or focused). Place once per page.
 * For a relic it has a star picker: choosing a star ticks the relic and adds the star bonus to the totals.
 * Behind the content, the relic series' region picture (if any) shows faintly at the top, fading out by
 * about 58% of the card's height.
 */
import { computed, nextTick, ref, watch } from 'vue';
import { backgroundUrl, data, regionsOf, qualityGlow, bannerPicture, relicIcon } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { seriesAnchor, useSeriesJump } from '../../composables/useSeriesJump.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { percent } from '../../core/format.js';
import ElementIcon from '../ui/ElementIcon.vue';
import QualityBadge from '../ui/QualityBadge.vue';

const store = useTrackerStore();
const { tip, host, keep, hideSoon } = useRelicTip();
const { goToSeries } = useSeriesJump();
const card = ref(null);
// `below`: the card sits under the box, so its arrow points up. `arrow`: the arrow's centre, from the card's left.
const pos = ref({ left: 0, top: 0, below: false, arrow: 0 });

const item = computed(() => tip.value?.item);
const relicName = (id) => data.relics.relics[id]?.name ?? '';
// The box's relic series is the first part of its tick key (`syl-m-cr-0`).
const series = computed(() => tip.value && data.seriesById[tip.value.key.split('-')[0]]);
const pic = computed(() => series.value && bannerPicture(regionsOf(data, series.value)));

const max = data.stars.length - 1;
const levels = Array.from({ length: max + 1 }, (_, n) => n);
const starLabel = (n) => (n === max ? 'Awakened' : n === 0 ? 'No stars' : `${n} star${n > 1 ? 's' : ''}`);

const star = computed(() => (tip.value ? store.star(tip.value.key) : 0));
const ticked = computed(() => tip.value && store.isTicked(tip.value.key));
const base = computed(() => (tip.value ? store.rate(tip.value.row.key, tip.value.stat.key) : null));
const value = computed(() => (tip.value ? store.valueAt(tip.value.row.key, tip.value.stat.key, star.value) : 0));
// For a set box: the bonus it counts (its row: Complete set, 3-star or Awakened), and the set's other bonuses.
const bonus = computed(() => item.value?.set?.bonuses.find((b) => b.label === tip.value?.row.label));
const otherBonuses = computed(() => item.value?.set?.bonuses.filter((b) => b !== bonus.value) ?? []);
const element = computed(() => {
  const e = item.value?.relic?.elementStat;
  if (!e) return '';
  const v = Math.floor(e.value * (data.stars[star.value] ?? 1) * 100) / 100;
  // "Water Affinity" → "Affinity": the element itself is shown as its icon.
  const name = e.name.replace(new RegExp(`^${item.value.relic.element}\\s+`), '');
  return `${name} ${v}${e.unit}`;
});

// Above the box if it fits, otherwise below; kept inside the window. The arrow points at the box's centre,
// kept clear of the card's rounded corners.
async function place() {
  const t = tip.value;
  await nextTick();
  const el = card.value;
  if (!t || !el) return;
  const gap = 10;
  const { width, height } = el.getBoundingClientRect();
  const centre = t.rect.left + t.rect.width / 2;
  const left = Math.min(Math.max(8, centre - width / 2), window.innerWidth - width - 8);
  const above = t.rect.top - height - gap;
  const below = above < 8;
  pos.value = {
    left,
    top: below ? Math.min(t.rect.bottom + gap, window.innerHeight - height - 8) : above,
    below,
    arrow: Math.min(Math.max(20, centre - left), width - 20),
  };
}
watch(tip, place);
</script>

<template>
  <Teleport :to="host || 'body'">
    <div
      v-if="item"
      ref="card"
      role="dialog"
      data-relic-popover
      :aria-label="item.kind === 'relic' ? item.relic.name : item.set.name"
      class="fixed z-50 w-80 max-w-[calc(100vw-16px)] text-sm text-ink"
      :style="{ left: `${pos.left}px`, top: `${pos.top}px` }"
      @mouseenter="keep()"
      @mouseleave="hideSoon()"
      @focusin="keep()"
      @focusout="hideSoon()"
    >
      <!-- The arrow pointing at the box. Its base overlaps the card's border by 1px to hide that bit of border. -->
      <svg
        aria-hidden="true"
        width="18"
        height="9"
        viewBox="0 0 18 9"
        data-popover-arrow
        class="absolute z-10 -translate-x-1/2 overflow-visible fill-surface stroke-line"
        :class="pos.below ? 'bottom-[calc(100%-1px)]' : 'top-[calc(100%-1px)] rotate-180'"
        :style="{ left: `${pos.arrow}px` }"
      >
        <path d="M0 9.5 L9 0.5 L18 9.5" stroke-width="1" stroke-linejoin="round" />
      </svg>
      <div class="relative overflow-hidden rounded-card border border-line bg-surface p-4 shadow-card">
      <!-- The picture is moved up by 30% of the card's height; the fade stays where it is on the card. -->
      <div
        v-if="pic"
        class="pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,#000,transparent_58%)]"
      >
        <img
          :src="backgroundUrl(pic.background)"
          alt=""
          class="size-full -translate-y-[30%] object-cover"
          :style="{ objectPosition: pic.backgroundPosition || 'center' }"
        />
      </div>
      <div class="relative">
        <template v-if="item.kind === 'relic'">
          <div class="flex items-center gap-3.5">
            <img
              :src="relicIcon(item.id)"
              alt=""
              width="64"
              height="55"
              class="h-14 w-16 shrink-0 object-contain"
              :style="{ background: qualityGlow(item.relic.quality) }"
            />
            <div class="min-w-0">
              <p class="font-display text-lg leading-tight font-semibold">{{ item.relic.name }}</p>
              <p class="mt-1.5 flex items-center gap-1.5">
                <QualityBadge :quality="item.relic.quality" />
                <ElementIcon :element="item.relic.element" />
              </p>
            </div>
          </div>

          <!-- The main stat, the thing to read first: large, between two lines. -->
          <div class="mt-4 border-y border-on-image/20 py-3" data-relic-effect>
            <p class="eyebrow text-on-image/50!">Effect</p>
            <p class="mt-1 flex flex-wrap items-baseline gap-x-2 font-display text-xl leading-tight font-semibold">
              <template v-if="base != null">
                {{ tip.stat.label }} +{{ percent(value) }}
                <span v-if="star" class="font-mono text-sm text-good">(+{{ percent(value - base) }})</span>
              </template>
              <template v-else>{{ item.relic.effect }}</template>
            </p>
          </div>

          <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
            <template v-if="element">
              <dt class="text-muted">Element</dt>
              <dd class="flex items-center gap-1"><ElementIcon :element="item.relic.element" />{{ element }}</dd>
            </template>
            <template v-if="item.relic.set">
              <dt class="text-muted">Set</dt>
              <dd>{{ item.relic.set }}</dd>
            </template>
            <template v-if="item.relic.from">
              <dt class="text-muted">From</dt>
              <dd>
                <a
                  v-if="series"
                  :href="`#${seriesAnchor(series.id)}`"
                  class="rounded-sm text-accent underline decoration-accent-rail underline-offset-2 hover:decoration-accent focus-visible:outline-2 focus-visible:outline-accent"
                  :title="`Go to ${series.name}`"
                  @click.prevent="goToSeries(series.id)"
                  >{{ item.relic.from }}</a
                >
                <template v-else>{{ item.relic.from }}</template>
              </dd>
            </template>
          </dl>
          <div class="mt-4">
            <p class="mb-2 text-xs font-semibold text-muted">Stars</p>
            <div class="flex gap-1.5" role="group" aria-label="Stars">
              <button
                v-for="n in levels"
                :key="n"
                type="button"
                :aria-label="starLabel(n)"
                :title="starLabel(n)"
                :aria-pressed="String(ticked && star === n)"
                class="flex h-9 flex-1 items-center justify-center rounded-ctl border font-mono text-xs font-semibold transition-colors"
                :class="ticked && star === n ? '' : 'border-line-strong text-muted hover:border-accent-rail hover:text-ink'"
                :style="
                  ticked && star === n
                    ? { background: n === max ? 'var(--star-holo)' : `var(--star-${n})`, color: `var(--star-${n}-ink)`, borderColor: 'transparent' }
                    : null
                "
                @click="store.setStar(tip.key, n)"
              >
                <FaIcon v-if="n === max" icon="star" class="text-base" data-awakened-star />
                <template v-else>{{ n }}<FaIcon v-if="n" icon="star" class="ml-px text-[8px]" /></template>
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <p class="font-display text-lg leading-tight font-semibold">{{ item.set.name }}</p>
          <p class="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <QualityBadge :quality="item.set.quality" />
            <FaIcon icon="layer-group" class="text-[13px]" aria-hidden="true" />
            Set
          </p>
          <!-- The bonus this box counts, like a relic's main stat: large, between two lines. -->
          <div class="mt-4 border-y border-on-image/20 py-3" data-relic-effect>
            <p class="eyebrow text-on-image/50!">{{ tip.row.label }} bonus</p>
            <p class="mt-1 font-display text-xl leading-tight font-semibold">
              <template v-if="base != null">{{ tip.stat.label }} +{{ percent(base) }}</template>
              <template v-else>{{ bonus?.effect }}</template>
            </p>
          </div>
          <ul class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
            <li v-for="id in item.set.relics" :key="id" class="flex min-w-0 items-center gap-2 text-xs">
              <img :src="relicIcon(id)" alt="" width="64" height="55" class="h-7 w-8 shrink-0 object-contain"
                :style="{ background: qualityGlow(item.set.quality, 49) }"
              />
              <span class="truncate">{{ relicName(id) }}</span>
            </li>
          </ul>
          <template v-if="otherBonuses.length">
            <p class="mt-4 mb-1.5 text-xs font-semibold text-muted">Other set bonuses</p>
            <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
              <template v-for="b in otherBonuses" :key="b.label">
                <dt class="text-muted">{{ b.label }}</dt>
                <dd>{{ b.effect }}</dd>
              </template>
            </dl>
          </template>
          <!-- Collects the set bonus: the way to collect one on a touch screen, where a tap only opens this card. A
               toggle with a fixed label, like the other toggle buttons: pressed (with a check) while collected. -->
          <button
            type="button"
            :aria-pressed="String(!!ticked)"
            data-collected
            class="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-ctl border text-[13px] font-semibold transition-colors"
            :class="ticked ? 'border-transparent bg-accent text-surface' : 'border-line-strong text-muted hover:border-accent-rail hover:text-ink'"
            @click="store.setTick(tip.key, !ticked)"
          >
            <FaIcon :icon="ticked ? 'check' : 'layer-group'" class="text-xs" />
            Collected
          </button>
        </template>
      </div><!-- content -->
      </div><!-- card -->
    </div>
  </Teleport>
</template>
