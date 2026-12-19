<script setup>
/** A relic's icon (public/relics/<id>.webp). Its width and height are the icon's own, so the space is kept while
 * it loads; size it with a class. Decorative: what it is, is said in text or the box's label. */
import { relicIcon } from '../../data/index.js';

defineProps({ id: { type: String, required: true } });
</script>

<template>
  <img :src="relicIcon(id)" alt="" width="64" height="55" class="object-contain" />
</template>
