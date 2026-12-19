<script setup>
/**
 * The details card for the relic or set under the pointer (or focused). Place once per page.
 * For a relic it has a star rating, as in the game: five stars that light up to its star level (hovering previews),
 * then the awakened star; awakened turns all five prismatic too. Choosing one ticks the relic and adds the star bonus to the totals; choosing the highest
 * lit star again goes back to 0★. Collected (relics and sets) ticks it on or off: a collected relic with no lit
 * star is 0★.
 * Behind the content, the relic series' region picture (if any) shows faintly at the top, fading out by
 * about 58% of the card's height.
 * Opened by a tap on a touch screen (tip.sheet), it's a sheet at the bottom of the screen instead, like Google Maps'
 * place sheet: it slides up, has a grab handle and a close button, and closes on a drag down (useDragDismiss). The
 * box it shows is scrolled clear of it. Collected and the star picker are how to change a box on touch.
 */
import { computed, nextTick, ref, watch } from 'vue';
import { backgroundUrl, data, regionsOf, qualityGlow, bannerPicture, relicIcon } from '../../data/index.js';
import { useRelicTip } from '../../composables/useRelicTip.js';
import { useDragDismiss } from '../../composables/useDragDismiss.js';
import { seriesAnchor, useSeriesJump } from '../../composables/useSeriesJump.js';
import { useTrackerStore } from '../../stores/tracker.js';
import { percent } from '../../core/format.js';
import ElementIcon from '../ui/ElementIcon.vue';
import QualityBadge from '../ui/QualityBadge.vue';
import StarIcon from '../ui/StarIcon.vue';

const store = useTrackerStore();
const { tip, host, keep, hide, hideSoon } = useRelicTip();
const { goToSeries } = useSeriesJump();
const card = ref(null);
// `side`: where the card sits from the box (above, below, left or right; its arrow points back at the box).
// `arrow`: the arrow's centre, from the card's left (above/below) or top (left/right).
const pos = ref({ left: 0, top: 0, side: 'above', arrow: 0 });

const item = computed(() => tip.value?.item);
const relicName = (id) => data.relics.relics[id]?.name ?? '';
// The box's relic series is the first part of its tick key (`syl-m-cr-0`).
const series = computed(() => tip.value && data.seriesById[tip.value.key.split('-')[0]]);
const pic = computed(() => series.value && bannerPicture(regionsOf(data, series.value)));

const max = data.stars.length - 1;
const stars = Array.from({ length: max - 1 }, (_, i) => i + 1); // 1★ … 5★; max is awakened
const starLabel = (n) => (n === max ? 'Awakened' : `${n} star${n > 1 ? 's' : ''}`);

const star = computed(() => (tip.value ? store.star(tip.value.key) : 0));
const ticked = computed(() => tip.value && store.isTicked(tip.value.key));
// The star rating: the star under the pointer (a preview of what choosing it lights), else the relic's own.
const preview = ref(null);
const shown = computed(() => preview.value ?? (ticked.value ? star.value : 0));
const lit = (n) => shown.value >= n; // awakened lights all five too
/** Choosing the highest lit star again goes back to 0★ (still collected). */
const pick = (n) => store.setStar(tip.value.key, ticked.value && star.value === n ? (n === max ? max - 1 : 0) : n);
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

// Above the box if it fits, otherwise below; kept inside the window. In a table (table view), where a stat's boxes
// run down a column, beside the box's cell instead, so it doesn't cover the boxes above and below it (or next to it
// in the cell): on the left, or on the right where the left has no room (the first stat columns). The arrow points at the box's centre, kept clear
// of the card's rounded corners.
const GAP = 10;
const EDGE = 8; // px kept clear of the window's edges
const clamp = (v, lo, hi) => Math.min(Math.max(lo, v), hi);
async function place() {
  const t = tip.value;
  if (t?.sheet) return;
  await nextTick();
  const el = card.value;
  if (!t || !el) return;
  const { width, height } = el.getBoundingClientRect();
  const r = t.rect;
  const cell = t.el.closest('td');
  if (cell) {
    // Beside the whole cell, so a cell's other boxes (side by side) stay in view too.
    const c = cell.getBoundingClientRect();
    const fitsLeft = c.left - GAP - width >= EDGE;
    const fitsRight = c.right + GAP + width <= window.innerWidth - EDGE;
    if (fitsLeft || fitsRight) {
      const middle = r.top + r.height / 2;
      const top = clamp(middle - height / 2, EDGE, window.innerHeight - height - EDGE);
      pos.value = {
        side: fitsLeft ? 'left' : 'right',
        left: fitsLeft ? c.left - GAP - width : c.right + GAP,
        top,
        arrow: clamp(middle - top, 20, height - 20),
      };
      return;
    }
  }
  const centre = r.left + r.width / 2;
  const left = clamp(centre - width / 2, EDGE, window.innerWidth - width - EDGE);
  const above = r.top - height - GAP;
  const below = above < EDGE;
  pos.value = {
    side: below ? 'below' : 'above',
    left,
    top: below ? Math.min(r.bottom + GAP, window.innerHeight - height - EDGE) : above,
    arrow: clamp(centre - left, 20, width - 20),
  };
}
watch(tip, place);

// The sheet. `asSheet` keeps its last value while it closes, so it slides back down.
const asSheet = ref(false);
watch(tip, (t) => t && (asSheet.value = !!t.sheet));
const drag = useDragDismiss(card, 'y', hide);
// When its content fits (no scrolling), a drag down anywhere on the sheet closes it; otherwise only the handle does.
const body = ref(null);
const fits = ref(true);
// What scrolls the box: its nearest scrolling ancestor (in a modal, e.g. stat details, the modal's content), else
// the page. Never the page from inside a modal: it's locked behind the modal and must stay where it was.
function scrollerOf(el) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight) return p;
    if (p.tagName === 'DIALOG') return null;
  }
  return window;
}
// A modal's content can run out of room to lift a box near its end above the sheet: it gets extra space at the
// bottom while the sheet is open (`extra` px on `padded`). Switching boxes only ever adds to it, so the content
// doesn't drop and slide back up; when the sheet closes the content slides back down with it, smoothly, and the
// space goes once that's done (removing it at once would make the content snap).
let padded = null;
let extra = 0;
function unpad() {
  const s = padded;
  if (!s) return;
  padded = null;
  const done = () => !padded && (s.style.paddingBottom = '');
  const max = s.scrollHeight - extra - s.clientHeight;
  extra = 0;
  if (s.scrollTop <= max) return done();
  s.scrollTo({ top: max, behavior: 'smooth' });
  s.addEventListener('scrollend', done, { once: true });
  setTimeout(done, 600); // in case there's no scrollend event
}
// Scroll the box clear of the sheet when a new box opens in it.
watch(
  () => tip.value?.sheet && tip.value.key,
  async (key) => {
    if (!key) return unpad();
    await nextTick();
    fits.value = body.value ? body.value.scrollHeight <= body.value.clientHeight : true;
    const t = tip.value;
    const top = window.innerHeight - (card.value?.offsetHeight ?? 0) - 12;
    const need = t.el.getBoundingClientRect().bottom - top;
    if (need <= 0) return;
    const s = scrollerOf(t.el);
    if (s && s !== window) {
      if (padded && padded !== s) unpad();
      const room = s.scrollHeight - s.clientHeight - s.scrollTop;
      if (need > room) {
        if (!padded) extra = 0;
        const base = parseFloat(getComputedStyle(s).paddingBottom) - extra;
        extra += need - room;
        s.style.paddingBottom = `${base + extra}px`;
        padded = s;
      }
    }
    s?.scrollBy({ top: need, behavior: 'smooth' });
  },
);
</script>

<template>
  <Teleport :to="host || 'body'">
    <Transition
      :enter-from-class="asSheet ? 'translate-y-full' : ''"
      :leave-to-class="asSheet ? 'translate-y-full' : ''"
      :enter-active-class="asSheet ? 'transition-[translate] duration-250 ease-out' : ''"
      :leave-active-class="asSheet ? 'transition-[translate] duration-200 ease-in' : ''"
    >
    <div
      v-if="item"
      ref="card"
      role="dialog"
      data-relic-popover
      :data-sheet="asSheet || null"
      :data-side="asSheet ? null : pos.side"
      :aria-label="item.kind === 'relic' ? item.relic.name : item.set.name"
      class="fixed z-50 text-sm text-ink"
      :class="asSheet ? 'inset-x-0 bottom-0 mx-auto max-w-lg' : 'w-80 max-w-[calc(100vw-16px)]'"
      :style="asSheet ? null : { left: `${pos.left}px`, top: `${pos.top}px` }"
      @mouseenter="keep()"
      @mouseleave="hideSoon()"
      @focusin="keep()"
      @focusout="hideSoon()"
      @pointerdown="asSheet && drag.down($event)"
      @pointermove="asSheet && drag.move($event)"
      @pointerup="asSheet && drag.up($event)"
      @pointercancel="asSheet && drag.up($event)"
    >
      <!-- The arrow pointing at the box. Its base overlaps the card's border by 1px to hide that bit of border. -->
      <svg
        v-if="!asSheet && (pos.side === 'above' || pos.side === 'below')"
        aria-hidden="true"
        width="18"
        height="9"
        viewBox="0 0 18 9"
        data-popover-arrow
        class="absolute z-10 -translate-x-1/2 overflow-visible fill-surface stroke-line"
        :class="pos.side === 'below' ? 'bottom-[calc(100%-1px)]' : 'top-[calc(100%-1px)] rotate-180'"
        :style="{ left: `${pos.arrow}px` }"
      >
        <path d="M0 9.5 L9 0.5 L18 9.5" stroke-width="1" stroke-linejoin="round" />
      </svg>
      <!-- Beside the box (table view): the same arrow on the card's right edge pointing right, or mirrored on its left. -->
      <svg
        v-else-if="!asSheet"
        aria-hidden="true"
        width="9"
        height="18"
        viewBox="0 0 9 18"
        data-popover-arrow
        class="absolute z-10 -translate-y-1/2 overflow-visible fill-surface stroke-line"
        :class="pos.side === 'left' ? 'left-[calc(100%-1px)]' : 'right-[calc(100%-1px)] -scale-x-100'"
        :style="{ top: `${pos.arrow}px` }"
      >
        <path d="M-0.5 0 L8.5 9 L-0.5 18" stroke-width="1" stroke-linejoin="round" />
      </svg>
      <div
        ref="body"
        class="relative border border-line bg-surface p-4 shadow-card"
        :class="
          asSheet
            ? (fits ? 'touch-none ' : 'touch-pan-y ') + 'max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-card border-x-0 border-b-0 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:border-x'
            : 'overflow-hidden rounded-card'
        "
      >
      <!-- The sheet's grab handle (drag it down to close; touch-none, so the drag isn't taken for a scroll) and close
           button (the title leaves room for it). -->
      <template v-if="asSheet">
        <div class="relative z-10 -mx-4 -mt-4 flex h-6 touch-none items-center justify-center" data-sheet-handle aria-hidden="true">
          <span class="h-1 w-10 rounded-xs bg-line-strong" />
        </div>
        <button
          type="button"
          class="absolute top-2 right-2 z-10 flex size-9 items-center justify-center rounded-ctl text-muted hover:bg-raised hover:text-ink"
          aria-label="Close"
          data-sheet-close
          @click="hide()"
        >
          <FaIcon icon="xmark" class="text-lg" />
        </button>
      </template>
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
          <div class="flex items-center gap-3.5" :class="{ 'pr-8': asSheet }">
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
            <!-- Centred; in the touch sheet spread across its width, with finger-sized (44px) buttons. -->
            <div
              class="flex items-center"
              :class="asSheet ? 'justify-evenly' : 'justify-center gap-1'"
              role="group"
              aria-label="Stars"
              data-star-rating
              @pointerleave="preview = null"
            >
              <button
                v-for="n in stars"
                :key="n"
                type="button"
                :aria-label="starLabel(n)"
                :title="starLabel(n)"
                :aria-pressed="String(ticked && star === n)"
                class="flex items-center justify-center rounded-ctl"
                :class="asSheet ? 'size-11' : 'size-9'"
                :data-lit="lit(n) || undefined"
                @pointerenter="(e) => e.pointerType === 'mouse' && (preview = n)"
                @click="pick(n)"
              >
                <StarIcon class="size-6" :prismatic="shown === max" :lit="lit(n)" />
              </button>
              <span class="mx-2 h-6 w-px bg-line" aria-hidden="true" />
              <button
                type="button"
                :aria-label="starLabel(max)"
                :title="starLabel(max)"
                :aria-pressed="String(ticked && star === max)"
                class="flex items-center justify-center rounded-ctl"
                :class="asSheet ? 'size-11' : 'size-9'"
                :data-lit="shown === max || undefined"
                @pointerenter="(e) => e.pointerType === 'mouse' && (preview = max)"
                @click="pick(max)"
              >
                <StarIcon class="size-6" prismatic :lit="shown === max" />
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <p class="font-display text-lg leading-tight font-semibold" :class="{ 'pr-8': asSheet }">{{ item.set.name }}</p>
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
        </template>
        <!-- Collects the set bonus or the relic (a collected relic with no lit star is 0★). A toggle with a fixed label,
             like the other toggle buttons: pressed (with a check) while collected. -->
        <button
          type="button"
          :aria-pressed="String(!!ticked)"
          data-collected
          class="mt-4 flex h-9 w-full items-center justify-center gap-2 rounded-ctl border text-[13px] font-semibold transition-colors"
          :class="ticked ? 'border-transparent bg-accent text-surface' : 'border-line-strong text-muted hover:border-accent-rail hover:text-ink'"
          @click="store.setTick(tip.key, !ticked)"
        >
          <FaIcon :icon="ticked ? 'check' : item.kind === 'relic' ? 'gem' : 'layer-group'" class="text-xs" />
          Collected
        </button>
      </div><!-- content -->
      </div><!-- card -->
    </div>
    </Transition>
  </Teleport>
</template>
