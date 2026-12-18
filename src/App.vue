<script setup>
import SiteHeader from './components/layout/SiteHeader.vue';
import SiteFooter from './components/layout/SiteFooter.vue';
import ToastHost from './components/ui/ToastHost.vue';
import MobileMenu from './components/layout/MobileMenu.vue';
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <SiteHeader />
    <RouterView class="flex-1" />
    <SiteFooter />
    <MobileMenu />
    <ToastHost />
  </div>
</template>
