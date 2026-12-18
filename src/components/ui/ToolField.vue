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
});
</script>

<template>
  <div class="flex flex-col gap-1.5" :data-tool-field="id">
    <span class="flex items-center gap-1.5 pl-3 font-mono text-[11px] font-medium tracking-[0.12em] text-faint uppercase">
      <span :id="`${id}-label`">{{ label }}</span>
      <HelpTip :id="`${id}-tip`" :title="helpTitle || label" :text="help" />
    </span>
    <div class="flex items-center gap-2">
      <slot />
    </div>
  </div>
</template>
