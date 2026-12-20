<script setup>
/**
 * One item of a toolbar: a small label above its control(s), with a "?" (HelpTip) after the label that explains
 * it. The label's id is `${id}-label` and the help text's is `${id}-tip`: point the control at them with
 * aria-labelledby / aria-describedby.
 */
import HelpTip from './HelpTip.vue';
import BulletList from './BulletList.vue';

defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  help: { type: Array, required: true }, // short points, shown as a list
  helpTitle: { type: String, default: '' }, // the help card's title, if not the label
  // A short live note after the "?", coloured by its tone: { tone: 'pending' | 'good' | 'warn', text }, e.g. Saving….
  // Only items given one (even null, before the first save) have it.
  status: { type: Object, default: undefined },
});
const TONE = { pending: 'text-pending', good: 'text-good', warn: 'text-warn' };
</script>

<template>
  <div class="flex flex-col gap-1.5" :data-tool-field="id">
    <span class="eyebrow flex items-center gap-1.5 pl-3">
      <span :id="`${id}-label`">{{ label }}</span>
      <HelpTip :id="`${id}-tip`" :title="helpTitle || label"><BulletList :items="help" /></HelpTip>
      <span v-if="status !== undefined" role="status" class="font-sans text-xs font-medium tracking-normal normal-case" :class="TONE[status?.tone]" data-save-status>
        {{ status?.text }}
      </span>
    </span>
    <div class="flex items-center gap-2">
      <slot />
    </div>
  </div>
</template>
