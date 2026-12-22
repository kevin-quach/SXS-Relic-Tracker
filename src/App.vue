<script setup>
/**
 * The app's shell, a dashboard: the sidebar fixed at the left from lg (AppSidebar: pages, the tracker's menus and
 * regions, the theme), the page beside it; below lg a header with a hamburger for the same in a drawer (MobileMenu).
 */
import AppSidebar from './components/layout/AppSidebar.vue';
import SiteHeader from './components/layout/SiteHeader.vue';
import SiteFooter from './components/layout/SiteFooter.vue';
import ToastHost from './components/ui/ToastHost.vue';
import MobileMenu from './components/layout/MobileMenu.vue';
</script>

<template>
  <AppSidebar />
  <div class="flex min-h-dvh flex-col transition-[padding] duration-200 ease-out motion-reduce:transition-none lg:pl-(--sidebar-w)">
    <SiteHeader />
    <RouterView class="flex-1" />
    <SiteFooter />
    <MobileMenu />
    <ToastHost />
  </div>
</template>
