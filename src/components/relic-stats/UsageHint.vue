<script setup>
/** How to use the tracker, as a short list. In the "How to use" card in the page header; in the phone menu on phones. */
</script>

<template>
  <ul class="list-disc space-y-1.5 pl-4 marker:text-faint" data-usage-hint>
    <li>Click a relic or set bonus to collect it. Click a relic again for each new star; after awakened it's no longer collected. Right-click goes back a star. Hover for its details.</li>
    <li>
      In a relic's details, select a star to set how many it has (select the last lit star again for none), or the
      prismatic star at the end for awakened. Collected collects it with no stars, or uncollects it.
    </li>
    <li>
      On a touch screen, tap a relic or set bonus for its details, then collect it and set its stars there. With
      the One tap interaction mode (under Tracking), a tap collects it and adds stars instead; press and hold for its
      details.
    </li>
    <li>Switch on the regions your server has reached under Tracking, or switch a single relic series off to leave it out of the totals. Select a region's banner to fold its relic series away or bring them back.</li>
    <li>Stat totals are base values (at 0★); the green +% next to one is the extra from stars. Select a stat total for its details.</li>
  </ul>
</template>
