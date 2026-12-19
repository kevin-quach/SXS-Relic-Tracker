<script setup>
/**
 * One setting in a menu panel (Tracking, View, Filter): its name, an optional line explaining it, then its
 * control(s). The name's id is `id`: point a single control at it with aria-labelledby, or pass `group` to make the
 * whole thing a group named by it (for several controls, e.g. a list of switches or a row of chips).
 */
defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  hint: { type: String, default: '' },
  group: { type: Boolean, default: false },
});
</script>

<template>
  <div :role="group ? 'group' : undefined" :aria-labelledby="group ? id : undefined">
    <span :id="id" class="block font-semibold text-ink">{{ title }}</span>
    <span v-if="hint" class="block text-xs text-muted">{{ hint }}</span>
    <div class="mt-2"><slot /></div>
  </div>
</template>
