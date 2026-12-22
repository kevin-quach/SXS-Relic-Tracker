<script setup>
/**
 * Shows the toasts from useToast(). Mounted once in App.vue. A toast's timer pauses while it's hovered or focused.
 * Bottom left (top right was easy to miss); on phones across the bottom, just above the floating Settings button.
 * It's a manual popover so it sits in the top layer, above open modals.
 * The top layer stacks by opening order, so it's raised again whenever a
 * toast is added or a modal opens while toasts are up.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useToast } from "../../composables/useToast.js";
import BaseButton from "./BaseButton.vue";
import { mobile } from "../../composables/media.js";
import { useFooterLift } from "../../composables/useFooterLift.js";

// On phones above the floating Settings button (4.5rem up); like it, the toasts rise above the footer when it's in view.
const footerLift = useFooterLift();
const bottom = computed(() => ({
  bottom: `calc(${mobile.value ? "4.5rem" : "1rem"} + max(env(safe-area-inset-bottom, 0px), ${footerLift.value}px))`,
}));

const { toasts, dismiss, pause, resume } = useToast();
const host = ref(null);

function raise() {
  const el = host.value;
  if (!el?.showPopover) return;
  if (el.matches(":popover-open")) el.hidePopover();
  el.showPopover();
}

watch(
  () => toasts.value.length,
  (n, old) => {
    if (n > (old ?? 0)) raise();
    else if (!n && host.value?.matches(":popover-open"))
      host.value.hidePopover();
  },
);

// A modal (<dialog>) opening goes on top of the toasts: put them back above it.
function onToggle(e) {
  if (e.newState === "open" && e.target !== host.value && toasts.value.length)
    raise();
}
onMounted(() => document.addEventListener("toggle", onToggle, true));
onBeforeUnmount(() => document.removeEventListener("toggle", onToggle, true));
</script>

<template>
  <div
    ref="host"
    popover="manual"
    :style="bottom"
    role="status"
    aria-live="polite"
    class="pointer-events-none fixed inset-x-3 top-auto m-0 flex w-auto max-w-sm flex-col gap-2 overflow-visible border-0 bg-transparent p-0 sm:left-4 sm:right-auto sm:w-full lg:left-[calc(var(--sidebar-w)+1rem)]"
  >
    <TransitionGroup
      enter-from-class="-translate-x-4 opacity-0"
      leave-to-class="-translate-x-4 opacity-0"
      enter-active-class="transition duration-200 ease-out motion-reduce:transition-none"
      leave-active-class="transition duration-200 ease-in motion-reduce:transition-none"
    >
      <div
        v-for="t in toasts"
        :key="t.id"
        data-toast
        @mouseenter="pause(t.id)"
        @mouseleave="resume(t.id)"
        @focusin="pause(t.id)"
        @focusout="resume(t.id)"
        class="pointer-events-auto flex items-start gap-3 rounded-card border border-line bg-surface p-3 pr-2 text-ink shadow-card"
      >
        <span
          class="mt-0.5 grid size-6 shrink-0 place-items-center rounded-ctl bg-accent-rail text-surface"
        >
          <FaIcon icon="check" class="text-xs" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="font-semibold">{{ t.title }}</p>
          <p v-if="t.detail" class="text-sm text-muted">{{ t.detail }}</p>
        </div>
        <BaseButton
          v-if="t.action"
          class="shrink-0 self-center"
          data-toast-action
          @click="(t.action.run(), dismiss(t.id))"
        >
          {{ t.action.label }}
        </BaseButton>
        <button
          type="button"
          class="grid size-7 shrink-0 place-items-center rounded-ctl text-muted hover:bg-line/50 hover:text-ink"
          aria-label="Dismiss"
          @click="dismiss(t.id)"
        >
          <FaIcon icon="xmark" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>
