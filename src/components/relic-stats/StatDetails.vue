<script setup>
/**
 * The details of one stat's total (opened by clicking it in the totals card): the figures, then every relic
 * and set behind it, grouped by quality and row type. The boxes work like the ones in the relic series cards:
 * tick them, and hover for the popover (drawn inside this dialog while it's open). On a wide screen with a mouse
 * (`paned`) the modal is wider and the details show in a side panel to the right of the list instead
 * (RelicTipContent, useRelicTip's pane), so they never cover the figures; it keeps the last box hovered, so the
 * pointer can go over to its stars and Collect button; a click anywhere else empties it.
 */
import { computed, ref, watch } from "vue";
import CenterModal from "../ui/CenterModal.vue";
import CloseButton from "../ui/CloseButton.vue";
import QualityBadge from "../ui/QualityBadge.vue";
import ColorSwatch from "../ui/ColorSwatch.vue";
import StatBox from "./StatBox.vue";
import RelicTipContent from "./RelicTipContent.vue";
import { hasTouch, wide } from "../../composables/media.js";
import { QUALITIES, QUALITY_COLORS } from "../../data/index.js";
import { useRelicTip } from "../../composables/useRelicTip.js";
import { useTrackerStore } from "../../stores/tracker.js";
import { percent } from "../../core/format.js";
import { useCountUp } from "../../composables/useCountUp.js";

const store = useTrackerStore();
const { tip, host, pane, hide } = useRelicTip();
const modal = ref(null);

const open = computed({
  get: () => !!store.openStat,
  set: (v) => !v && (store.openStat = null),
});
const stat = computed(() =>
  store.data.stats.find((s) => s.key === store.openStat),
);
const t = computed(() => stat.value && store.totals.stats[stat.value.key]);
const rows = computed(() =>
  stat.value ? store.breakdown(stat.value.key) : [],
);
// The big number and the stars' +% count to new values as you collect here, like the totals card (no colours here);
// opening another stat shows its figures at once.
const obtained = useCountUp(
  () => t.value?.obtained ?? 0,
  () => store.openStat,
);
const bonus = useCountUp(
  () => t.value?.bonus ?? 0,
  () => store.openStat,
);
const withStars = computed(() =>
  percent(obtained.shown.value + bonus.shown.value),
);
const hasBonus = computed(() => bonus.shown.value > 0.005);
// The sum in words, for screen readers (the grid's + and = are only drawn).
const srSum = computed(() =>
  !t.value?.total
    ? "Nothing collected counts toward this stat."
    : `Collected ${percent(t.value.obtained)}` +
      (t.value.bonus > 0
        ? `, plus ${percent(t.value.bonus)} from stars and awakening, ${percent(t.value.obtained + t.value.bonus)} in total.`
        : "."),
);
// Collected / all boxes, for relic rows or set rows only.
const tally = (kind) => {
  const of = rows.value.filter((r) => store.data.rowType[r.row].kind === kind);
  return {
    have: of.reduce((n, r) => n + r.have, 0),
    boxes: of.reduce((n, r) => n + r.boxes.length, 0),
  };
};
// The figures under the bar, each with its own label, in the totals card's order (what's left, then of what).
// The big number above is what's obtained.
const figures = computed(() =>
  [
    {
      key: "remaining",
      label: "Remaining",
      value: percent(t.value.total - t.value.obtained),
    },
    { key: "total", label: "Base total", value: percent(t.value.total) },
    {
      key: "relics",
      label: "Relics collected",
      short: "Relics",
      ...tally("relic"),
    },
    { key: "sets", label: "Set bonuses", short: "Sets", ...tally("set") },
  ]
    .filter((f) => f.boxes == null || f.boxes > 0) // no Set bonuses figure when no set adds to this stat (or set bonuses are off)
    .map(({ have, boxes, ...f }) =>
      boxes == null ? f : { ...f, value: have, of: boxes },
    ),
);

// The progress bar, split by where the obtained % comes from: mythic, legendary and epic relics (in their badge
// colours) and set bonuses (grey). Each segment's width is its share of the stat's total, so together they fill
// as much of the bar as is obtained (at 0★, like the totals).
const SETS = { color: "var(--color-sets)", text: "var(--color-sets-ink)" };
const segments = computed(() => {
  if (!t.value?.total) return [];
  const sum = (keep) =>
    rows.value
      .filter((r) => keep(store.data.rowType[r.row]))
      .reduce((n, r) => n + r.obtained, 0);
  const parts = QUALITIES.map((q) => ({
    key: q,
    label: `${q} relics`,
    value: sum((rt) => rt.kind === "relic" && rt.quality === q),
    ...QUALITY_COLORS[q],
  }));
  parts.push({
    key: "sets",
    label: "Set bonuses",
    value: sum((rt) => rt.kind === "set"),
    ...SETS,
  });
  return parts
    .filter((s) => s.value > 0)
    .map((s) => ({ ...s, width: (s.value / t.value.total) * 100 }));
});
const barLabel = computed(() =>
  segments.value.length
    ? `${percent(t.value.obtained)} of ${percent(t.value.total)}: ${segments.value.map((s) => `${s.label} ${percent(s.value)}`).join(", ")}`
    : `None of ${percent(t.value?.total ?? 0)} yet`,
);

// Rows grouped by quality, in row-types order: Mythic relics, then its sets, then Legendary…
const groups = computed(() => {
  const out = [];
  for (const r of rows.value) {
    const rt = store.data.rowType[r.row];
    let g = out.at(-1);
    if (g?.quality !== rt.quality)
      out.push((g = { quality: rt.quality, rows: [] }));
    g.rows.push({ ...r, type: rt });
  }
  return out;
});
const excluded = computed(
  () => store.data.series.filter((s) => store.isExcluded(s.id)).length,
);

// The popover moves into the dialog while it's open, and closes with it.
const paned = computed(() => wide.value && !hasTouch.value);
watch(open, (v) => {
  hide();
  host.value = v ? modal.value?.el : null;
});
watch([open, paned], ([v, p]) => {
  if (pane.value && !(v && p)) hide(); // the window got narrow: no panel to keep the details in
  pane.value = v && p;
});
const paneTip = computed(() => (tip.value?.pane ? tip.value : null));
</script>

<template>
  <CenterModal
    ref="modal"
    v-model:open="open"
    full
    :size="paned ? 'xl' : 'lg'"
    :title="stat ? `${stat.label} details` : 'Stat details'"
  >
    <template v-if="stat" #header>
      <h2 class="pr-10 text-2xl">{{ stat.label }}</h2>
      <!-- Laid out as a sum, each figure with its label under it: Collected (the base value, the big one) + Stars
           (what stars and awakening add) = Total. Without stars it's just Collected. A grid, so the numbers share a
           baseline whatever their size, each centred over its label (alone, it lines up with the title). -->
      <div
        class="mt-2 grid w-max items-baseline gap-x-3"
        :class="
          hasBonus
            ? 'grid-cols-[repeat(5,auto)] justify-items-center'
            : 'grid-cols-1'
        "
        aria-hidden="true"
        data-stat-sum
      >
        <b class="font-display text-3xl font-semibold">{{
          t.total ? obtained.text() : "–"
        }}</b>
        <template v-if="hasBonus">
          <span class="text-xl text-faint" aria-hidden="true">+</span>
          <b
            class="font-mono text-xl font-semibold text-good"
            data-stars-figure
            >{{ bonus.text() }}</b
          >
          <span class="text-xl text-faint" aria-hidden="true">=</span>
          <b class="font-display text-xl font-semibold" data-with-stars>{{
            withStars
          }}</b>
        </template>
        <span class="eyebrow">Collected</span>
        <template v-if="hasBonus">
          <span />
          <span class="eyebrow">Stars &amp; awakening</span>
          <span />
          <span class="eyebrow">Total</span>
        </template>
      </div>
      <p class="sr-only">{{ srSum }}</p>
      <!-- Hover (or keyboard focus) grows the bar to show each segment's % where it fits, and opens a legend
           under it with every part, so narrow segments are covered too. -->
      <div
        tabindex="0"
        role="img"
        :aria-label="barLabel"
        data-stat-bar
        class="group/bar mt-2 rounded-ctl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <div
          class="flex h-1.5 overflow-hidden rounded-xs bg-raised transition-[height] duration-200 group-hover/bar:h-6 group-focus-visible/bar:h-6"
        >
          <span
            v-for="s in segments"
            :key="s.key"
            :data-segment="s.key"
            class="@container flex min-w-0 items-center justify-center overflow-hidden transition-[width] duration-300 not-last:border-r not-last:border-surface/70"
            :style="{
              width: `${s.width}%`,
              background: s.color,
              color: s.text,
            }"
            :title="`${s.label}: ${percent(s.value)}`"
          >
            <span
              class="hidden truncate px-0.5 font-mono text-[11px] leading-none font-semibold opacity-0 transition-opacity duration-200 group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100 @min-[1.5rem]:block"
            >
              {{ percent(s.value) }}
            </span>
          </span>
        </div>
        <ul
          v-if="segments.length"
          data-stat-legend
          class="grid grid-rows-[0fr] gap-x-4 overflow-hidden font-mono text-xs opacity-0 transition-all duration-200 group-hover/bar:mt-2 group-hover/bar:grid-rows-[1fr] group-hover/bar:opacity-100 group-focus-visible/bar:mt-2 group-focus-visible/bar:grid-rows-[1fr] group-focus-visible/bar:opacity-100"
        >
          <li class="flex min-h-0 flex-wrap gap-x-4 gap-y-1">
            <span
              v-for="s in segments"
              :key="s.key"
              class="flex items-center gap-1.5"
            >
              <ColorSwatch :color="s.color" />
              <span class="text-muted">{{ s.label }}</span>
              <b class="font-semibold text-ink">{{ percent(s.value) }}</b>
            </span>
          </li>
        </ul>
      </div>
      <!-- One row everywhere, the figures sharing the width evenly. On phones: tighter, with short labels ("Relics", "Sets"), and swiped sideways if it
           still doesn't fit (the row runs to the screen's edges). -->
      <dl
        class="mt-3 flex max-sm:-mx-5 max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:px-5 max-sm:[scrollbar-width:none]"
        data-stat-figures
      >
        <div
          v-for="f in figures"
          :key="f.key"
          :data-figure="f.key"
          class="flex flex-1 shrink-0 flex-col gap-0.5 border-line pr-3 not-first:border-l not-first:pl-3 sm:pr-6 sm:not-first:pl-6"
        >
          <dt class="eyebrow whitespace-nowrap">
            <template v-if="f.short"
              ><span class="sm:hidden">{{ f.short }}</span
              ><span class="max-sm:hidden">{{ f.label }}</span></template
            >
            <template v-else>{{ f.label }}</template>
          </dt>
          <dd
            class="mt-auto font-mono text-sm font-semibold whitespace-nowrap text-ink"
          >
            {{ f.value
            }}<span v-if="f.of != null" class="font-normal text-muted">
              / {{ f.of }}</span
            >
          </dd>
        </div>
      </dl>
    </template>

    <template v-if="stat">
      <div
        :class="
          paned && 'grid grid-cols-[minmax(0,1fr)_20rem] items-start gap-6'
        "
      >
        <div>
          <p v-if="!groups.length" class="text-sm text-muted">
            No relics or sets add to {{ stat.label }} in the relic series that
            are switched on.
          </p>
          <section v-for="g in groups" :key="g.quality" class="not-first:mt-6">
            <h3 class="mb-3"><QualityBadge :quality="g.quality" /></h3>
            <div class="space-y-4">
              <div v-for="row in g.rows" :key="row.row">
                <p class="mb-2 flex flex-wrap items-baseline gap-x-3 text-sm">
                  <span class="flex items-center gap-1.5 font-semibold">
                    <FaIcon
                      v-if="row.type.kind === 'set'"
                      icon="layer-group"
                      class="text-[12px] text-muted"
                      aria-hidden="true"
                    />
                    {{ row.type.kind === "set" ? row.type.label : "Relics" }}
                  </span>
                  <span class="font-mono text-xs text-muted">
                    {{ row.have }}/{{ row.boxes.length }} ·
                    {{ percent(row.obtained) }} of {{ percent(row.total) }}
                  </span>
                  <span
                    v-if="row.bonus > 0"
                    class="font-mono text-xs font-semibold text-good"
                    >+{{ percent(row.bonus) }}</span
                  >
                </p>
                <div class="flex flex-wrap gap-2 pt-1.5 pr-1.5">
                  <StatBox
                    v-for="b in row.boxes"
                    :key="b.key"
                    :series="store.data.seriesById[b.series]"
                    :row-type="row.type"
                    :stat="stat"
                    :j="b.j"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
        <!-- The side panel: stays in view while the list scrolls (sticky in the modal's scrolling body). The card and
           the placeholder before it share a height (--pane-h: the tallest card, a relic's with its set, is about 37rem),
           so the modal keeps its size; on a short window it's what fits under the modal's header, and the card
           scrolls inside. -->
        <aside
          v-if="paned"
          class="sticky top-0 [--pane-h:min(37.5rem,calc(100dvh-15rem))]"
          aria-label="Relic details"
          data-stat-pane
        >
          <div
            v-if="paneTip"
            class="relative flex h-(--pane-h) flex-col select-none scrollbar-none overflow-x-hidden overflow-y-auto rounded-card border border-line bg-surface p-4 text-sm shadow-card"
          >
            <CloseButton
              class="absolute top-2 right-2 z-10"
              data-pane-close
              @click="hide()"
            />
            <RelicTipContent :key="paneTip.key" :tip="paneTip" closable fill />
          </div>
          <p
            v-else
            class="grid h-(--pane-h) place-items-center rounded-card border border-dashed border-line-strong p-6 text-center text-sm text-muted"
            data-stat-pane-empty
          >
            Hover a relic or set to see its details here.
          </p>
        </aside>
      </div>
      <!-- Across the whole modal, under the list and the side panel. -->
      <p
        v-if="excluded || !store.state.sb"
        class="mt-6 border-t border-line pt-3 text-xs text-faint"
      >
        Only what counts toward the base totals is shown<template
          v-if="excluded"
          >: {{ excluded }} relic series switched off</template
        ><template v-if="!store.state.sb"
          >{{ excluded ? ", and" : ":" }} set bonuses off</template
        >.
      </p>
    </template>
  </CenterModal>
</template>
