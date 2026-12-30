/**
 * The one store for the tracker: saved state, view flags and saving.
 * Calculations live in src/core; this file only wires them to Vue.
 */
import { defineStore } from "pinia";
import { computed, ref, shallowRef, watch } from "vue";
import { ELEMENTS, QUALITIES, data, listText } from "../data/index.js";
import { useToast } from "../composables/useToast.js";

/** Every stat's key, in display order (stats.json). */
const STAT_KEYS = data.stats.map((s) => s.key);
import {
  cellKey,
  computeTotals,
  seriesProgress,
  statBreakdown,
  count as countOf,
  defaultState,
  startHiddenRegions,
  isIncluded,
  maxStar,
  nextTap,
  prevTap,
  rate as rateOf,
  starMultiplier,
  starOf,
  boxShown as boxShownIn,
  collectedHidden,
  toCount,
  toStar,
  toValue,
  valueKey,
  visibleRows,
  progressLine,
  isUnlocked,
  regionKey,
  regionStatus as regionStatusIn,
  serverProgress as serverProgressIn,
  setServerProgress as setServerProgressIn,
  collect,
  setTiers,
  relicRaise,
  syncSets,
  applySync,
  followsRelics,
  setOfBox,
  relicKey,
  isSetRow,
} from "../core/model.js";
import { decode, encode } from "../core/codec.js";
import { createStorage } from "../core/storage/index.js";
import { usePersistentRef } from "../composables/usePersistentRef.js";
import { tableFits as fitsTable } from "../composables/media.js";

/** The icon size choices (store.iconSize); sizes themselves are --relic-box in app.css. */
const ICON_SIZES = [
  { key: "sm", name: "Small" },
  { key: "md", name: "Medium" },
  { key: "lg", name: "Large" },
];

/** How the stat totals card shows (store.totalsMode). Full and Condensed stay at the top while scrolling. */
const TOTALS_MODES = [
  { key: "full", name: "Full" },
  { key: "condensed", name: "Condensed" },
  { key: "hidden", name: "Hidden" },
];

export const useTrackerStore = defineStore("tracker", () => {
  const { toast } = useToast();
  // ── state ────────────────────────────────────────────────────────────
  /** @type {import('vue').Ref<import('../core/model.js').TrackerState>} */
  const state = ref(defaultState(data));

  // View flags: not saved. Starting values come from defaults.json.
  const editMode = ref(!!data.defaults.editMode);
  const exportOpen = ref(false);
  const shareOpen = ref(false); // the Share modal (share/ShareModal.vue)
  const resetOpen = ref(false); // the Reset confirmation (ResetModal.vue)
  // Collecting a set bonus that changes its relics asks first (SetRelicsModal.vue), until "Don't remind me again":
  // the set bonus box and the relics it would change (relicRaise), or null when it isn't asking.
  const setRelicsAsk = ref(null);
  const setRelicsReminder = usePersistentRef("set-relics-reminder", true);
  const settingsOpen = ref(false);
  // The stat whose details modal is open (a stat key), or null.
  const openStat = ref(null);
  // The element filter: element names picked in the Filter menu (none picked shows every box). Only boxes of a
  // picked element show; rows and relic series left empty fold away. View only: the totals
  // don't change, and it's remembered per browser. Edit mode ignores it.
  const elementFilter = usePersistentRef("element-filter", []);
  const elementsShown = computed(() =>
    editMode.value ? [] : elementFilter.value,
  );
  // "Missing only": only what you're missing shows (with an element picked, what an elemental summon can still
  // give you). Boxes collected while it's on stay (`kept`, not saved) until it's switched off and on, so stars can
  // still be added. Like the element filter otherwise.
  const hideCollected = usePersistentRef("hide-collected", false);
  // The rarity filter: rarities picked in the Filter menu (none picked shows all). Only rows of a picked rarity
  // show (relic and set rows alike); relic series left empty fold away. Like the element filter otherwise.
  const qualityFilter = usePersistentRef("quality-filter", []);
  // The stat filter: stat keys picked in the Filter menu (none picked shows all). Only those stats show, in the base
  // totals card, the cards and the tables (statsShown), for a role that only cares about some (a DPS: Offense).
  // View only (each base total is its own stat, so none changes), remembered per browser; edit mode ignores it.
  const statFilter = usePersistentRef("stat-filter", []);
  const statsShown = computed(() =>
    editMode.value || !statFilter.value.length
      ? data.stats
      : data.stats.filter((s) => statFilter.value.includes(s.key)),
  );
  // Whether the stats shown fit across the relic series tables (and the base totals card lined up with them); if not,
  // those rows are dragged sideways together (useDragScroll's `shared`). Picking fewer stats can make them fit.
  const tableFits = computed(() => fitsTable(statsShown.value.length));
  const kept = shallowRef(new Set());
  watch(hideCollected, () => (kept.value = new Set()));
  const keep = (key) =>
    hideCollected.value &&
    !kept.value.has(key) &&
    (kept.value = new Set([...kept.value, key]));
  // How many filters are on (Missing only counts as one, each picked element or rarity as one): the Filter
  // button's badge.
  // The stat filter counts once, however many stats are picked (Offense alone is four).
  const activeFilters = computed(
    () =>
      (hideCollected.value ? 1 : 0) +
      elementFilter.value.length +
      qualityFilter.value.length +
      (statFilter.value.length ? 1 : 0),
  );
  // Region banners whose relic series are folded away (by banner key, e.g. "aqualis+loong-haven").
  // A view preference: remembered per browser, not part of progress or export codes.
  // A new visitor starts with every region but the start regions (defaults.json) folded away.
  const hiddenRegions = usePersistentRef(
    "hidden-regions",
    startHiddenRegions(data),
  );
  // Relic series cards folded to their header (by selecting the header), by id. Like hiddenRegions.
  const foldedSeries = usePersistentRef("folded-series", []);
  // How big relic and set boxes are: "sm", "md" (default) or "lg". A view preference; applied as
  // data-icon-size on <html>, which sets --relic-box in app.css.
  const iconSize = usePersistentRef("icon-size", "md");
  // How relic series show: 'list' (default) or 'table' (wide screens only: `wide` in composables/media.js). A view preference.
  const seriesView = usePersistentRef("series-view", "list");
  // One-tap collecting on a touch screen: a tap steps the box on like a mouse click, and press and hold opens
  // its sheet. Off (default): a tap only opens the sheet. A preference, remembered per browser.
  const oneTap = usePersistentRef("one-tap", false);
  // Where a relic's details show on hover (mouse only): 'anchored' (next to the relic, default) or 'corner'
  // (fixed at the bottom right of the screen, kept until closed). A view preference.
  const popoverPlace = usePersistentRef("popover-place", "anchored");
  // The stat totals card: 'full', 'condensed' (one line and a bar per stat) or 'hidden'. A view preference.
  const totalsMode = usePersistentRef("totals-mode", "full");
  // The phone menu drawer (MobileMenu.vue: pages and theme). Not saved.
  const menuOpen = ref(false);
  // The phone toolbar drawer (TrackerDrawer.vue: the tracker's options), from the floating Toolbar button. Not saved.
  const toolsOpen = ref(false);
  // The drawer's section to scroll to as it opens ('tracking', 'view', 'filter'), or null for the top.
  const toolsSection = ref(null);
  // Open the Settings drawer, at one section: on touch screens the toolbar's menus open it rather than a dropdown.
  function openTools(section = null) {
    toolsSection.value = section;
    toolsOpen.value = true;
  }
  watch(iconSize, (v) => (document.documentElement.dataset.iconSize = v), {
    immediate: true,
  });

  // What saving is doing, for the toolbar's Progress: { tone: 'pending' | 'good' | 'warn', text } or null.
  const saveStatus = ref(null);
  const storage = shallowRef(createStorage(data));

  // ── getters ──────────────────────────────────────────────────────────
  const totals = computed(() => computeTotals(data, state.value));
  const exportCode = computed(() => encode(data, state.value));
  const hasEditedValues = computed(() => Object.keys(state.value.v).length > 0);
  const hasTicks = computed(() => Object.keys(state.value.on).length > 0 || Object.keys(state.value.r).length > 0);
  /** Whether Reset would change anything: ticks, set bonuses, series switches, folded regions or relic series. */
  const canReset = computed(() => {
    const start = defaultState(data);
    const same = (a, b) =>
      a.length === b.length && a.every((k) => b.includes(k));
    return (
      hasTicks.value ||
      state.value.sb !== start.sb ||
      !same(Object.keys(state.value.x), Object.keys(start.x)) ||
      !same(hiddenRegions.value, startHiddenRegions(data)) ||
      foldedSeries.value.length > 0
    );
  });

  const series = (id) => data.seriesById[id];
  const count = (seriesId, row, stat) =>
    countOf(state.value, series(seriesId), row, stat);
  const rate = (row, stat) => rateOf(data, state.value, row, stat);
  const isTicked = (key) => !!state.value.on[key];
  /** Star level of a ticked relic box (0 when none or not ticked). */
  const star = (key) => starOf(data, state.value, key);
  /** The % a relic row's box adds at a star level. */
  const valueAt = (row, stat, s) =>
    (rate(row, stat) ?? 0) * starMultiplier(data, s);
  const isExcluded = (seriesId) => !!state.value.x[seriesId];
  const rowIncluded = (seriesId, row) =>
    isIncluded(data, state.value, series(seriesId), row);
  /** What makes up a stat's total, by row type: see statBreakdown in core/model.js. */
  const breakdown = (stat) => statBreakdown(data, state.value, stat);
  const rowsToShow = (seriesId) =>
    visibleRows(data, state.value, series(seriesId), {
      editMode: editMode.value,
      elements: elementsShown.value,
      qualities: qualityFilter.value,
      stats: statFilter.value,
      hideCollected: hideCollected.value && !editMode.value,
      kept: kept.value,
    });
  /** A relic series card's "12 / 40", over what the element, rarity and stat filters show (seriesProgress). */
  const progressOf = (seriesId) =>
    seriesProgress(data, state.value, series(seriesId), {
      elements: elementsShown.value,
      qualities: editMode.value ? [] : qualityFilter.value,
      stats: editMode.value ? [] : statFilter.value,
    });
  /** Whether box j of a cell shows under the element filter and Missing only (both ignored in edit mode). */
  const boxShown = (seriesId, row, stat, j) =>
    boxShownIn(data, seriesId, row, stat, j, elementsShown.value) &&
    !(
      hideCollected.value &&
      !editMode.value &&
      collectedHidden(
        state.value,
        `${cellKey(seriesId, row, stat)}-${j}`,
        kept.value,
      )
    );

  // ── saving ───────────────────────────────────────────────────────────
  let saving = null;
  let dirty = false;

  /** How long "Saving…" shows at least (ms), so a quick save reads as one step rather than a flicker. */
  const SAVING_MIN_MS = 400;

  /** Saves now; overlapping calls are coalesced into one more save. */
  async function persist() {
    dirty = true;
    if (saving) return saving;
    saving = (async () => {
      const start = performance.now();
      saveStatus.value = { tone: "pending", text: "Saving…" };
      let done = null;
      // A change made while "Saving…" is still showing is saved in the same round.
      do {
        while (dirty) {
          dirty = false;
          try {
            await storage.value.save(state.value);
            done = { tone: "good", text: `Saved in ${storage.value.label}` };
          } catch {
            done = { tone: "warn", text: "This browser is blocking saving" };
          }
        }
        const wait = SAVING_MIN_MS - (performance.now() - start);
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      } while (dirty);
      saveStatus.value = done;
      saving = null;
    })();
    return saving;
  }

  /** Every change goes through here: apply, then save. */
  function change(fn) {
    fn(state.value);
    return persist();
  }

  async function init() {
    const saved = await storage.value.load();
    if (saved) state.value = saved;
    fixSets();
  }

  // ── actions ──────────────────────────────────────────────────────────
  /**
   * Collects a box or takes it back. A set bonus brings its set's lower ones with it (collecting Awakened collects
   * 3-star and Complete set too) and takes the higher ones away with it (setTiers), so a set is never awakened but
   * not complete. Collecting one also collects its set's relics, at the stars it needs (relicRaise: 3★ for 3-star,
   * awakened for Awakened); the first times, it asks first (setRelicsAsk), and nothing changes until Continue.
   * A set whose four relics are all tracked follows them instead (followsRelics): its bonuses can't be set by hand
   * (this does nothing), and any relic change brings them in line (changeRelics).
   * @param {{ confirmed?: boolean }} [opts] confirmed: the ask was answered (confirmSetRelics)
   */
  function setTick(key, on, { confirmed = false } = {}) {
    // A set that follows its relics: collecting a bonus raises the relics (no need to ask: the bonus is theirs to
    // give), and syncSets then collects it from them; taking one back by hand can't stick (the relics would collect
    // it again), so it's done by changing a relic.
    const follows = followsRelics(data, setOfBox(data, key));
    if (follows && !on) return;
    const { below, above } = setTiers(data, key);
    const keys = [key, ...(on ? below : above)];
    const raise = on ? relicRaise(data, state.value, key) : [];
    if (raise.length && setRelicsReminder.value && !confirmed && !follows) {
      setRelicsAsk.value = { key, raise };
      return;
    }
    const apply = (s) => {
      for (const k of keys) {
        if (on) collect(data, s, k);
        else {
          delete s.on[k];
          delete s.st[k];
        }
      }
      for (const r of raise) {
        collect(data, s, r.key);
        if (r.star > 0) s.st[r.key] = r.star;
      }
    };
    const relics = [...(isSetRow(data, key.split("-")[1]) ? [] : [key]), ...raise.map((r) => r.key)];
    changeRelics([...keys, ...raise.map((r) => r.key)], apply, relics, on);
  }

  /**
   * Makes a change with Undo (collectWithUndo): what `apply` does, then the bonuses of the sets that follow the
   * changed relics (`relics`, tick keys) brought in line (syncSets: collected or taken back), worked out on a copy of
   * the state first, so Undo knows every box it touched.
   */
  function changeRelics(keys, apply, relics, shown = true) {
    const next = { ...state.value, x: { ...state.value.x }, on: { ...state.value.on }, st: { ...state.value.st } };
    apply(next);
    const sync = relics.length ? syncSets(data, next, relics) : { on: [], off: [] };
    const all = [...keys, ...sync.on, ...sync.off];
    if (shown) [...keys, ...sync.on].forEach(keep); // stays shown under Missing only
    collectWithUndo(all, (s) => {
      apply(s);
      applySync(data, s, sync);
    });
  }

  /** Brings every set that follows its relics in line with them (saved progress or a code from before the rule). */
  function fixSets() {
    const sync = syncSets(data, state.value);
    if (sync.on.length || sync.off.length) change((s) => applySync(data, s, sync));
  }

  /** The set bonus ask's Continue: collects it as asked, and with remember off, never asks again. */
  function confirmSetRelics(remind = true) {
    const ask = setRelicsAsk.value;
    setRelicsAsk.value = null;
    if (!remind) setRelicsReminder.value = false;
    if (ask) setTick(ask.key, true, { confirmed: true });
  }

  /**
   * Sets a relic's star level, and ticks it, since you own it. Choosing 0 on a relic already ticked at 0★
   * unticks it, so 0 works as an on/off for a relic without stars.
   */
  function setStar(key, raw) {
    const n = toStar(data, raw);
    const on = !!state.value.on[key];
    if (n === 0 && on && !star(key)) return setTick(key, false);
    if (on && n === star(key)) return;
    changeRelics(
      [key],
      (s) => {
        collect(data, s, key);
        if (n > 0) s.st[key] = n;
        else delete s.st[key];
      },
      [key],
    );
  }

  // ── a relic by its id (the Collection Tracker) ─────────────────────────
  // A relic with a box here is that box (the same progress on both pages); any other is kept in `r`.
  /** Whether a relic is collected. */
  const relicCollected = (id) => {
    const key = relicKey(data, id);
    return key ? isTicked(key) : id in state.value.r;
  };
  /** A collected relic's star level (0 for none or not collected). */
  const relicStar = (id) => {
    const key = relicKey(data, id);
    return key ? star(key) : (state.value.r[id] ?? 0);
  };
  /** Collects a relic at a star level, as setStar does a box: 0 on one collected at 0★ takes it back. */
  function setRelicStar(id, raw) {
    const key = relicKey(data, id);
    if (key) return setStar(key, raw);
    const n = toStar(data, raw);
    if (n === 0 && relicCollected(id) && !relicStar(id)) return setRelicCollected(id, false);
    if (relicCollected(id) && n === relicStar(id)) return;
    change((s) => (s.r = { ...s.r, [id]: n }));
  }
  /** Collects a relic (at 0★) or takes it back, with its stars. */
  function setRelicCollected(id, on) {
    const key = relicKey(data, id);
    if (key) return setTick(key, on);
    if (on === relicCollected(id)) return;
    change((s) => {
      const { [id]: _, ...rest } = s.r;
      s.r = on ? { ...rest, [id]: 0 } : rest;
    });
  }

  /** A click on a box: a relic steps up to awakened and stops there; a set toggles (nextTap). */
  function cycleTick(key, isRelic) {
    const on = isTicked(key);
    const next = nextTap(isRelic, on, star(key), maxStar(data));
    if (next === null) setTick(key, false);
    else if (on && next === star(key)) return; // an awakened relic: nothing to do
    else if (next === 0) setTick(key, true);
    else setStar(key, next);
  }

  /** A right-click on a box: one star back, or unticked from 0★ (prevTap). An unticked box stays unticked. */
  function stepBackTick(key) {
    if (!isTicked(key)) return;
    const prev = prevTap(star(key));
    if (prev === null) setTick(key, false);
    else setStar(key, prev);
  }

  function setCount(seriesId, row, stat, raw) {
    const n = toCount(toValue(raw) ?? 0);
    change((s) => {
      s.n[cellKey(seriesId, row, stat)] = n;
    });
  }

  function setValue(row, stat, raw) {
    const v = toValue(raw);
    change((s) => {
      s.v[valueKey(row, stat)] = v;
    });
  }

  /** Puts every stat value back to the default from defaults.json. */
  function resetValues() {
    if (!Object.keys(state.value.v).length) return;
    change((s) => {
      s.v = {};
    });
  }

  /** The relic series a server unlocks after the start, in order (Tracking menu, Server progress). */
  const unlockLine = progressLine(data);
  /** How far the server has got along unlockLine (0: just the start), or null for Custom (serverProgress). */
  const serverProgress = computed(() => serverProgressIn(data, state.value));
  /**
   * Makes a change that can unlock or lock regions (Server progress, collecting), and folds the region banners to
   * match: one it unlocks opens, one it locks folds; the others stay as they were folded by hand.
   * @returns {string[]} the banner keys it unlocked
   */
  const bannerKeys = [...new Set(data.series.map(regionKey))];
  function changeUnlocks(fn) {
    const was = new Set(
      bannerKeys.filter((k) => isUnlocked(data, state.value, k)),
    );
    change(fn);
    const opened = bannerKeys.filter(
      (k) => !was.has(k) && isUnlocked(data, state.value, k),
    );
    const hidden = new Set(hiddenRegions.value);
    for (const k of bannerKeys) {
      const now = isUnlocked(data, state.value, k);
      if (now && !was.has(k)) hidden.delete(k);
      else if (!now && was.has(k)) hidden.add(k);
    }
    if (
      hidden.size !== hiddenRegions.value.length ||
      [...hidden].some((k) => !hiddenRegions.value.includes(k))
    )
      hiddenRegions.value = [...hidden];
    return opened;
  }

  /**
   * Collects boxes (or picks a relic's stars) with changeUnlocks, and when that unlocks regions, says so in a toast with
   * Undo: it takes back just that, the boxes as they were and the relic series switched on (their banners fold
   * again), leaving anything done since alone.
   */
  function collectWithUndo(keys, fn) {
    const before = {
      x: { ...state.value.x },
      boxes: keys.map((k) => [k, !!state.value.on[k], state.value.st[k]]),
    };
    const opened = changeUnlocks(fn);
    const regions = [...new Set(opened.filter((k) => !k.includes("+")))].map(
      (k) => data.regionById[k]?.name ?? k,
    );
    if (!regions.length) return;
    toast({
      title: `Unlocked ${listText(regions)}`,
      detail: "Collecting there means your server has reached it.",
      action: {
        label: "Undo",
        run: () =>
          changeUnlocks((s) => {
            s.x = before.x;
            for (const [k, on, st] of before.boxes) {
              if (on) s.on[k] = 1;
              else delete s.on[k];
              if (on && st) s.st[k] = st;
              else delete s.st[k];
            }
          }),
      },
    });
  }
  /**
   * Bulk edit (the Collection Tracker): many relics, by id, in one change. `on: false` takes them back (their stars
   * too); `on: true` collects them, at `star` if given (0–6; 0 = no stars), else keeping the stars they have. A relic
   * with a box changes its box (unlocking its relic series and syncing its set, as one collect does); any other, `r`.
   * One toast says what changed, with Undo, which puts every relic touched (and the relic series it unlocked) back.
   * @returns {number} how many relics changed
   */
  function bulkRelics(ids, { on, star = null }) {
    const n = star == null ? null : toStar(data, star);
    const changes = (id) => {
      if (!on) return relicCollected(id);
      return !relicCollected(id) || (n != null && relicStar(id) !== n);
    };
    const todo = ids.filter(changes);
    if (!todo.length) return 0;
    const boxed = todo.map((id) => relicKey(data, id)).filter(Boolean);
    const free = todo.filter((id) => !relicKey(data, id));
    const apply = (s) => {
      for (const k of boxed) {
        if (!on) {
          delete s.on[k];
          delete s.st[k];
          continue;
        }
        collect(data, s, k);
        if (n > 0) s.st[k] = n;
        else if (n === 0) delete s.st[k];
      }
      const r = { ...s.r };
      for (const id of free) {
        if (on) r[id] = n ?? r[id] ?? 0;
        else delete r[id];
      }
      s.r = r;
    };
    // Worked out on a copy first, so Undo knows every box it touches, sets that follow these relics included.
    const next = { ...state.value, x: { ...state.value.x }, on: { ...state.value.on }, st: { ...state.value.st } };
    apply(next);
    const sync = boxed.length ? syncSets(data, next, boxed) : { on: [], off: [] };
    const keys = [...boxed, ...sync.on, ...sync.off];
    const before = {
      x: { ...state.value.x },
      boxes: keys.map((k) => [k, !!state.value.on[k], state.value.st[k]]),
      r: free.map((id) => [id, state.value.r[id]]),
    };
    const opened = changeUnlocks((s) => {
      apply(s);
      applySync(data, s, sync);
    });
    const regions = [...new Set(opened.filter((k) => !k.includes("+")))].map((k) => data.regionById[k]?.name ?? k);
    const what = !on ? "Took back" : n == null ? "Collected" : n === maxStar(data) ? "Awakened" : `Set to ${n}★`;
    toast({
      title: `${what} ${todo.length} ${todo.length === 1 ? "relic" : "relics"}`,
      detail: regions.length ? `Unlocked ${listText(regions)}.` : undefined,
      action: {
        label: "Undo",
        run: () =>
          changeUnlocks((s) => {
            s.x = before.x;
            for (const [k, was, st] of before.boxes) {
              if (was) s.on[k] = 1;
              else delete s.on[k];
              if (was && st) s.st[k] = st;
              else delete s.st[k];
            }
            const r = { ...s.r };
            for (const [id, st] of before.r) {
              if (st == null) delete r[id];
              else r[id] = st;
            }
            s.r = r;
          }),
      },
    });
    return todo.length;
  }

  /** Whether a region banner (by key) has been unlocked: one that isn't says "Locked". */
  const isRegionUnlocked = (key) => isUnlocked(data, state.value, key);

  /** Unlocks the start and unlockLine's first p relic series, and locks the rest; their banners open or fold to match. */
  function setServerProgress(p) {
    return changeUnlocks((s) => setServerProgressIn(data, s, p));
  }
  /** A region's relic series on and off, for the read-only list under Server progress (regionStatus). */
  const regionStatus = (id) => regionStatusIn(data, state.value, id);

  const isRegionHidden = (key) => hiddenRegions.value.includes(key);

  /** Folds away (or brings back) the relic series under a region banner. Doesn't change the totals. */
  function toggleRegionHidden(key) {
    hiddenRegions.value = isRegionHidden(key)
      ? hiddenRegions.value.filter((k) => k !== key)
      : [...hiddenRegions.value, key];
  }

  const isSeriesFolded = (id) => foldedSeries.value.includes(id);
  /** Folds a relic series card to its header (or opens it again). Doesn't change the totals. */
  function toggleSeriesFolded(id) {
    foldedSeries.value = isSeriesFolded(id)
      ? foldedSeries.value.filter((k) => k !== id)
      : [...foldedSeries.value, id];
  }

  /**
   * Picks or unpicks one option of a filter (a list ref). The list is kept in the options' order, so the saved
   * list doesn't depend on the order they were picked in. Unpicking all ("All") is setting it to [].
   */
  const toggleIn = (list, options, item) =>
    (list.value = options.filter((o) =>
      o === item ? !list.value.includes(o) : list.value.includes(o),
    ));
  const toggleElementFilter = (element) =>
    toggleIn(elementFilter, ELEMENTS, element);
  const toggleQualityFilter = (quality) =>
    toggleIn(qualityFilter, QUALITIES, quality);
  const toggleStatFilter = (key) => toggleIn(statFilter, STAT_KEYS, key);
  /** Picks exactly these stats (a quick pick: Offense, Survival). */
  const setStatFilter = (keys) =>
    (statFilter.value = STAT_KEYS.filter((k) => keys.includes(k)));

  /** The Filter menu's Reset: everything shows again (Missing only off, no element, rarity or stat picked). */
  function resetFilters() {
    hideCollected.value = false;
    elementFilter.value = [];
    qualityFilter.value = [];
    statFilter.value = [];
  }

  function toggleSetBonuses() {
    change((s) => {
      s.sb = !s.sb;
    });
  }

  /**
   * Back to the start, like a new server: clears every tick and star, turns set bonuses on (as in
   * defaults.json), switches on only the start regions' relic series and folds away the other regions.
   * Edited box counts and stat values stay. The toolbars ask first (ResetModal.vue).
   */
  async function resetProgress() {
    if (!canReset.value) return;
    const start = defaultState(data);
    hiddenRegions.value = startHiddenRegions(data);
    foldedSeries.value = [];
    await change((s) => {
      s.on = {};
      s.st = {};
      s.r = {};
      s.sb = start.sb;
      s.x = start.x;
    });
    saveStatus.value = { tone: "good", text: "Progress reset" };
  }

  /**
   * Importing, in two steps so the page can ask first: checkCode() reads an export code without changing
   * anything; loadCode() then replaces the current progress with it.
   * @returns {{ ok: false, message: string } | { ok: true, code: ReturnType<typeof decode> }}
   */
  function checkCode(text) {
    if (!String(text).trim())
      return { ok: false, message: "Paste a code first." };
    const code = decode(text, data);
    if (!code)
      return {
        ok: false,
        message:
          "That code is incomplete or not from this tracker. Nothing was changed.",
      };
    return { ok: true, code };
  }

  /** Replaces the current progress with a code from checkCode(). @returns {string} what happened */
  function loadCode(code) {
    change((s) => Object.assign(s, code.state));
    fixSets();
    const n = Object.keys(code.state.on).length;
    let message = `Loaded ${n} collected ${n === 1 ? "relic or set bonus" : "relics and set bonuses"}.`;
    if (code.skipped.length)
      message += ` These relic series have changed since the code was made, so what was collected in them was skipped: ${code.skipped.join(", ")}.`;
    return message;
  }

  function toggleEditMode() {
    editMode.value = !editMode.value;
  }

  return {
    data,
    state,
    editMode,
    exportOpen,
    shareOpen,
    resetOpen,
    setRelicsAsk,
    setRelicsReminder,
    confirmSetRelics,
    settingsOpen,
    openStat,
    saveStatus,
    storage,
    totals,
    exportCode,
    hasTicks,
    canReset,
    hasEditedValues,
    count,
    rate,
    isTicked,
    star,
    valueAt,
    isExcluded,
    rowIncluded,
    breakdown,
    rowsToShow,
    progressOf,
    boxShown,
    init,
    setTick,
    setStar,
    relicCollected,
    relicStar,
    setRelicStar,
    setRelicCollected,
    bulkRelics,
    cycleTick,
    stepBackTick,
    setCount,
    setValue,
    resetValues,
    unlockLine,
    serverProgress,
    setServerProgress,
    regionStatus,
    isSeriesFolded,
    toggleSeriesFolded,
    iconSize,
    seriesView,
    oneTap,
    popoverPlace,
    totalsModes: TOTALS_MODES,
    totalsMode,
    menuOpen,
    toolsOpen,
    toolsSection,
    openTools,
    iconSizes: ICON_SIZES,
    isRegionHidden,
    isRegionUnlocked,
    toggleRegionHidden,
    elementFilter,
    activeFilters,
    toggleElementFilter,
    hideCollected,
    qualityFilter,
    toggleQualityFilter,
    statFilter,
    statsShown,
    tableFits,
    toggleStatFilter,
    setStatFilter,
    resetFilters,
    toggleSetBonuses,
    resetProgress,
    checkCode,
    loadCode,
    toggleEditMode,
  };
});
