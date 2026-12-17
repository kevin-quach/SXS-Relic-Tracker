<script setup>
import PageHeader from '../components/layout/PageHeader.vue';
import WipBadge from '../components/ui/WipBadge.vue';
</script>

<template>
  <main>
    <PageHeader
      eyebrow="Tracker"
      title="Relic Star Tracker"
      intro="Track the star level of every relic you own."
    >
      <template #badge><WipBadge /></template>
    </PageHeader>
    <div class="wrap pb-16">
      <section class="card flex flex-col items-start gap-3 p-6 sm:p-8">
        <p class="eyebrow">Work in progress</p>
        <h2 class="text-2xl">This tracker is being built</h2>
        <p class="max-w-[60ch] text-muted">
          The Relic Star Tracker isn't ready yet. In the meantime, the Relic Special Stat Tracker shows which relics you own and
          what they add to each stat.
        </p>
        <RouterLink
          to="/stats"
          class="mt-1 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-surface transition-opacity hover:opacity-90"
        >
          Open the Relic Special Stat Tracker
        </RouterLink>
      </section>
    </div>
  </main>
</template>
