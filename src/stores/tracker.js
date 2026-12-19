/**
 * The one store for the tracker: saved state, view flags and saving.
 * Calculations live in src/core; this file only wires them to Vue.
 */
import { defineStore } from 'pinia';
import { computed, ref, shallowRef, watch } from 'vue';
import { ELEMENTS, QUALITIES, data } from '../data/index.js';
import {
  cellKey,
  computeTotals,
  statBreakdown,
  count as countOf,
  defaultState,
  startHiddenRegions,
  isIncluded,
  nextTap,
  prevTap,
  rate as rateOf,
  starMultiplier,
  starOf,
  boxShown as boxShownIn,
  toCount,
  toStar,
  toValue,
  valueKey,
  visibleRows,
  regionStatus,
  setRegionCounted as setRegionIn,
} from '../core/model.js';
import { decode, encode } from '../core/codec.js';
import { createStorage } from '../core/storage/index.js';
import { usePersistentRef } from '../composables/usePersistentRef.js';

/** The icon size choices (store.iconSize); sizes themselves are --relic-box in app.css. */
const ICON_SIZES = [
  { key: 'sm', name: 'Small' },
  { key: 'md', name: 'Medium' },
  { key: 'lg', name: 'Large' },
];

/** How the stat totals card shows (store.totalsMode). Full and Condensed stay at the top while scrolling. */
const TOTALS_MODES = [
  { key: 'full', name: 'Full' },
  { key: 'condensed', name: 'Condensed' },
  { key: 'hidden', name: 'Hidden' },
];

export const useTrackerStore = defineStore('tracker', () => {
  // ── state ────────────────────────────────────────────────────────────
  /** @type {import('vue').Ref<import('../core/model.js').TrackerState>} */
  const state = ref(defaultState(data));

  // View flags: not saved. Starting values come from defaults.json.
  const editMode = ref(!!data.defaults.editMode);
  const exportOpen = ref(false);
  const resetOpen = ref(false); // the Reset confirmation (ResetModal.vue)
  const settingsOpen = ref(false);
  // The stat whose details modal is open (a stat key), or null.
  const openStat = ref(null);
  // "Hide disabled": folds away the rows of relic series that are switched off (their header stays, to switch
  // them back on). A preference, remembered per browser.
  const hideDisabled = usePersistentRef('hide-disabled-series', false);
  // The element filter: element names picked in the Filter menu (none picked shows every box). Only boxes of a
  // picked element show; rows and relic series left empty fold away. View only, like hideDisabled: the totals
  // don't change, and it's remembered per browser. Edit mode ignores it.
  const elementFilter = usePersistentRef('element-filter', []);
  const elementsShown = computed(() => (editMode.value ? [] : elementFilter.value));
  // The rarity filter: rarities picked in the Filter menu (none picked shows all). Only rows of a picked rarity
  // show (relic and set rows alike); relic series left empty fold away. Like the element filter otherwise.
  const qualityFilter = usePersistentRef('quality-filter', []);
  // How many filters are on (Hide disabled counts as one, each picked element or rarity as one): the Filter
  // button's badge.
  const activeFilters = computed(
    () => (hideDisabled.value ? 1 : 0) + elementFilter.value.length + qualityFilter.value.length,
  );
  // Region banners whose relic series are folded away (by banner key, e.g. "aqualis+loong-haven").
  // A view preference like hideDisabled: remembered per browser, not part of progress or export codes.
  // A new visitor starts with every region but the start regions (defaults.json) folded away.
  const hiddenRegions = usePersistentRef('hidden-regions', startHiddenRegions(data));
  // How big relic and set boxes are: "sm", "md" (default) or "lg". A view preference; applied as
  // data-icon-size on <html>, which sets --relic-box in app.css.
  const iconSize = usePersistentRef('icon-size', 'md');
  // How relic series show: 'cards' (default) or 'table' (wide screens only, see useWide). A view preference.
  const seriesView = usePersistentRef('series-view', 'cards');
  // One-tap collecting on a touch screen: a tap steps the box on like a mouse click, and press and hold opens
  // its sheet. Off (default): a tap only opens the sheet. A preference, remembered per browser.
  const oneTap = usePersistentRef('one-tap', false);
  // The stat totals card: 'full', 'condensed' (one line and a bar per stat) or 'hidden'. A view preference.
  const totalsMode = usePersistentRef('totals-mode', 'full');
  // The phone menu drawer (MobileMenu.vue: pages and theme). Not saved.
  const menuOpen = ref(false);
  // The phone toolbar drawer (TrackerDrawer.vue: the tracker's options), from the floating Toolbar button. Not saved.
  const toolsOpen = ref(false);
  watch(iconSize, (v) => (document.documentElement.dataset.iconSize = v), { immediate: true });

  const saveStatus = ref('');
  const storage = shallowRef(createStorage(data));

  // ── getters ──────────────────────────────────────────────────────────
  const totals = computed(() => computeTotals(data, state.value));
  const exportCode = computed(() => encode(data, state.value));
  const hasEditedValues = computed(() => Object.keys(state.value.v).length > 0);
  const hasTicks = computed(() => Object.keys(state.value.on).length > 0);
  /** Whether Reset would change anything: ticks, set bonuses, series switches or folded regions. */
  const canReset = computed(() => {
    const start = defaultState(data);
    const same = (a, b) => a.length === b.length && a.every((k) => b.includes(k));
    return (
      hasTicks.value ||
      state.value.sb !== start.sb ||
      !same(Object.keys(state.value.x), Object.keys(start.x)) ||
      !same(hiddenRegions.value, startHiddenRegions(data))
    );
  });

  const series = (id) => data.seriesById[id];
  const count = (seriesId, row, stat) => countOf(state.value, series(seriesId), row, stat);
  const rate = (row, stat) => rateOf(data, state.value, row, stat);
  const isTicked = (key) => !!state.value.on[key];
  /** Star level of a ticked relic box (0 when none or not ticked). */
  const star = (key) => starOf(data, state.value, key);
  /** The % a relic row's box adds at a star level. */
  const valueAt = (row, stat, s) => (rate(row, stat) ?? 0) * starMultiplier(data, s);
  const isExcluded = (seriesId) => !!state.value.x[seriesId];
  const rowIncluded = (seriesId, row) => isIncluded(data, state.value, series(seriesId), row);
  /** What makes up a stat's total, by row type: see statBreakdown in core/model.js. */
  const breakdown = (stat) => statBreakdown(data, state.value, stat);
  const rowsToShow = (seriesId) =>
    visibleRows(data, state.value, series(seriesId), {
      editMode: editMode.value,
      elements: elementsShown.value,
      qualities: qualityFilter.value,
    });
  /** Whether box j of a cell shows under the element filter. */
  const boxShown = (seriesId, row, stat, j) => boxShownIn(data, seriesId, row, stat, j, elementsShown.value);

  // ── saving ───────────────────────────────────────────────────────────
  let saving = null;
  let dirty = false;

  /** Saves now; overlapping calls are coalesced into one more save. */
  async function persist() {
    dirty = true;
    if (saving) return saving;
    saving = (async () => {
      while (dirty) {
        dirty = false;
        try {
          await storage.value.save(state.value);
          saveStatus.value = `Saved in ${storage.value.label}.`;
        } catch {
          saveStatus.value = 'This browser is blocking saving.';
        }
      }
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
  }

  // ── actions ──────────────────────────────────────────────────────────
  function setTick(key, on) {
    change((s) => {
      if (on) s.on[key] = 1;
      else {
        delete s.on[key];
        delete s.st[key];
      }
    });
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
    change((s) => {
      s.on[key] = 1;
      if (n > 0) s.st[key] = n;
      else delete s.st[key];
    });
  }

  /** A click on a box: ticks it, then steps its stars up to awakened, then unticks it (nextTap). */
  function cycleTick(key, isRelic) {
    const next = nextTap(isRelic, isTicked(key), star(key), data.stars.length - 1);
    if (next === null) setTick(key, false);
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

  /** Switches a relic series on (counted in the totals) or off. */
  function setSeriesCounted(seriesId, counted) {
    change((s) => {
      if (counted) delete s.x[seriesId];
      else s.x[seriesId] = 1;
    });
  }

  /** How many of a region's relic series are switched on: { on, total } (Tracking menu, Regions). */
  const regionCounted = (id) => regionStatus(data, state.value, id);
  /** Switches all of a region's relic series on or off (and the shared ones that need it). Folding stays. */
  function setRegionCounted(id, counted) {
    return change((s) => setRegionIn(data, s, id, counted));
  }

  const isRegionHidden = (key) => hiddenRegions.value.includes(key);

  /** Folds away (or brings back) the relic series under a region banner. Doesn't change the totals. */
  function toggleRegionHidden(key) {
    hiddenRegions.value = isRegionHidden(key)
      ? hiddenRegions.value.filter((k) => k !== key)
      : [...hiddenRegions.value, key];
  }

  function setTotalsMode(mode) {
    totalsMode.value = mode;
  }

  function setSeriesView(view) {
    seriesView.value = view;
  }

  /** The interaction mode on a touch screen: true for One tap, false for Default. */
  function setOneTap(on) {
    oneTap.value = on;
  }

  function setIconSize(size) {
    iconSize.value = size;
  }

  function toggleHideDisabled() {
    hideDisabled.value = !hideDisabled.value;
  }

  function toggleElementFilter(element) {
    const on = elementFilter.value.includes(element);
    // Kept in ELEMENTS order, so the saved list doesn't depend on the order they were picked in.
    elementFilter.value = ELEMENTS.filter((e) => (e === element ? !on : elementFilter.value.includes(e)));
  }

  /** The element filter's "All": no element picked, so every box shows. */
  function clearElementFilter() {
    elementFilter.value = [];
  }

  function toggleQualityFilter(quality) {
    const on = qualityFilter.value.includes(quality);
    // Kept in QUALITIES order, like the element filter.
    qualityFilter.value = QUALITIES.filter((q) => (q === quality ? !on : qualityFilter.value.includes(q)));
  }

  /** The rarity filter's "All": no rarity picked, so every row shows. */
  function clearQualityFilter() {
    qualityFilter.value = [];
  }

  /** "Reset filters": everything shows again (Hide disabled off, no element or rarity picked). */
  function resetFilters() {
    hideDisabled.value = false;
    elementFilter.value = [];
    qualityFilter.value = [];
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
    await change((s) => {
      s.on = {};
      s.st = {};
      s.sb = start.sb;
      s.x = start.x;
    });
    saveStatus.value = 'Progress reset.';
  }

  /**
   * Importing, in two steps so the page can ask first: checkCode() reads an export code without changing
   * anything; loadCode() then replaces the current progress with it.
   * @returns {{ ok: false, message: string } | { ok: true, code: ReturnType<typeof decode> }}
   */
  function checkCode(text) {
    if (!String(text).trim()) return { ok: false, message: 'Paste a code first.' };
    const code = decode(text, data);
    if (!code) return { ok: false, message: 'That code is incomplete or not from this tracker. Nothing was changed.' };
    return { ok: true, code };
  }

  /** Replaces the current progress with a code from checkCode(). @returns {string} what happened */
  function loadCode(code) {
    change((s) => Object.assign(s, code.state));
    const n = Object.keys(code.state.on).length;
    let message = `Loaded ${n} collected ${n === 1 ? 'relic or set bonus' : 'relics and set bonuses'}.`;
    if (code.skipped.length) message += ` These relic series have changed since the code was made, so what was collected in them was skipped: ${code.skipped.join(', ')}.`;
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
    resetOpen,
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
    boxShown,
    init,
    setTick,
    setStar,
    cycleTick,
    stepBackTick,
    setCount,
    setValue,
    resetValues,
    setSeriesCounted,
    regionCounted,
    setRegionCounted,
    hideDisabled,
    iconSize,
    seriesView,
    oneTap,
    setOneTap,
    totalsModes: TOTALS_MODES,
    totalsMode,
    setTotalsMode,
    menuOpen,
    toolsOpen,
    setSeriesView,
    iconSizes: ICON_SIZES,
    setIconSize,
    isRegionHidden,
    toggleRegionHidden,
    toggleHideDisabled,
    elements: ELEMENTS,
    elementFilter,
    activeFilters,
    toggleElementFilter,
    clearElementFilter,
    qualities: QUALITIES,
    qualityFilter,
    toggleQualityFilter,
    clearQualityFilter,
    resetFilters,
    toggleSetBonuses,
    resetProgress,
    checkCode,
    loadCode,
    toggleEditMode,
  };
});
