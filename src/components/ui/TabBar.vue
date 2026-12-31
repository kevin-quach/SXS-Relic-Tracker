<script setup>
/**
 * A row of tabs (the ARIA tabs pattern): one tab is selected and shows its panel, the others are a step away. The
 * selected one is underlined in ink; only it is in the tab order, and the arrow keys (Home, End too) move between them,
 * selecting as they go. Each panel is the caller's, with `id="<id>-<key>-panel"` and `aria-labelledby="<id>-<key>"`.
 *   id       prefix for the tabs' and panels' ids
 *   label    the tab list's accessible name
 *   tabs     [{ key, label, short?, icon? }]: `short` is shown instead of the label on phones (under 640px), so a
 *            row of tabs fits one line ("Region" for "By region"); screen readers still hear the label. Labels never
 *            wrap: keep them short.
 *   item     each tab gets a `data-<item>` attribute (for tests)
 * Where touch is the main input each tab is 44px tall.
 */
import { nextTick, ref } from 'vue';

const model = defineModel({ type: String, required: true });
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  tabs: { type: Array, required: true },
  item: { type: String, default: 'tab' },
});
const buttons = ref([]);

async function onKey(e, i) {
  const last = props.tabs.length - 1;
  const to = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
  if (to === undefined) return;
  e.preventDefault();
  model.value = props.tabs[to].key;
  await nextTick();
  buttons.value[to]?.focus();
}
</script>

<template>
  <div role="tablist" :aria-label="label" class="flex gap-4">
    <button
      v-for="(t, i) in tabs"
      :id="`${id}-${t.key}`"
      :key="t.key"
      ref="buttons"
      type="button"
      role="tab"
      :aria-selected="String(model === t.key)"
      :aria-controls="`${id}-${t.key}-panel`"
      :tabindex="model === t.key ? 0 : -1"
      v-bind="{ [`data-${item}`]: t.key }"
      :aria-label="t.short ? t.label : undefined"
      class="-mb-px flex shrink-0 items-center gap-1.5 border-b-2 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors pointer-coarse:min-h-11"
      :class="model === t.key ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'"
      @click="model = t.key"
      @keydown="onKey($event, i)"
    >
      <FaIcon v-if="t.icon" :icon="t.icon" class="text-xs" aria-hidden="true" />
      <template v-if="t.short"
        ><span class="sm:hidden" aria-hidden="true">{{ t.short }}</span
        ><span class="max-sm:hidden" aria-hidden="true">{{ t.label }}</span></template
      >
      <template v-else>{{ t.label }}</template>
    </button>
  </div>
</template>
