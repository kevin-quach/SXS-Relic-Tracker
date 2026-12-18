<script setup>
/**
 * One item of a toolbar: a small label above its control(s), with a "?" (HelpTip) after the label that explains
 * it. The label's id is `${id}-label` and the help text's is `${id}-tip`: point the control at them with
 * aria-labelledby / aria-describedby.
 */
import HelpTip from './HelpTip.vue';

defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  help: { type: String, required: true },
  helpTitle: { type: String, default: '' }, // the help card's title, if not the label
  status: { type: String, default: null }, // a short live note after the "?", e.g. "Saved in this browser."
});
</script>

<template>
  <div class="flex flex-col gap-1.5" :data-tool-field="id">
    <span class="eyebrow flex items-center gap-1.5 pl-3">
      <span :id="`${id}-label`">{{ label }}</span>
      <HelpTip :id="`${id}-tip`" :title="helpTitle || label" :text="help" />
      <span v-if="status !== null" role="status" class="font-sans text-xs tracking-normal text-faint normal-case">{{ status }}</span>
    </span>
    <div class="flex items-center gap-2">
      <slot />
    </div>
  </div>
</template>
