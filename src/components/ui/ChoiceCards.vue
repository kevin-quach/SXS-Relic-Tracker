<script setup>
/**
 * Two or more choices as cards side by side, each with an icon, a name and a short description; the chosen one
 * takes the pressed style. Radio buttons underneath, so keyboard (arrow keys) and screen readers work as usual.
 * Use with v-model (the chosen option's key). `name` groups the radios: make it unique on the page.
 *   options: [{ key, label, icon, text }]
 */
defineProps({
  options: { type: Array, required: true },
  name: { type: String, required: true },
  label: { type: String, required: true },
});
const model = defineModel({ type: String, required: true });
</script>

<template>
  <div role="radiogroup" :aria-label="label" class="grid grid-cols-2 gap-2" :data-choice-cards="name">
    <label
      v-for="o in options"
      :key="o.key"
      class="flex cursor-pointer flex-col gap-1 rounded-ctl border border-line bg-surface p-3 has-checked:pressed has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
      :data-choice="o.key"
    >
      <input v-model="model" type="radio" :name="name" :value="o.key" class="sr-only" />
      <FaIcon :icon="o.icon" class="text-lg" />
      <span class="font-semibold">{{ o.label }}</span>
      <span class="text-xs leading-snug text-muted">{{ o.text }}</span>
    </label>
  </div>
</template>
