<script setup>
import { routes, SITE_NAME } from '../../router.js';
import ThemeToggle from './ThemeToggle.vue';
import WipBadge from '../ui/WipBadge.vue';

const links = routes.filter((r) => r.meta?.nav);
</script>

<template>
  <header class="border-b border-line bg-surface">
    <div class="wrap flex flex-wrap items-center gap-x-6 gap-y-1 py-2.5 sm:h-14 sm:flex-nowrap sm:py-0">
      <RouterLink to="/" class="mr-auto flex items-center gap-2.5 font-display text-xl font-semibold text-ink sm:mr-0">
        <svg viewBox="0 0 32 32" class="size-7" aria-hidden="true">
          <rect width="32" height="32" rx="8" class="fill-ink" />
          <path d="M16 6l8.5 8.5L16 26 7.5 14.5z" class="fill-accent-rail" />
          <path d="M7.5 14.5h17M16 6l-3.5 8.5L16 26l3.5-11.5z" fill="none" class="stroke-ink" stroke-width="1.3" />
        </svg>
        {{ SITE_NAME }}
      </RouterLink>

      <nav aria-label="Main" class="order-last -mx-1 flex basis-full gap-1 overflow-x-auto pb-1 sm:order-none sm:mx-0 sm:basis-auto sm:pb-0">
        <RouterLink
          v-for="link in links"
          :key="link.path"
          :to="link.path"
          class="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[14.5px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink"
          active-class="bg-raised !text-ink"
        >
          {{ link.meta.nav }}
          <WipBadge v-if="link.meta.wip" small />
        </RouterLink>
      </nav>

      <ThemeToggle class="sm:ml-auto" />
    </div>
  </header>
</template>
