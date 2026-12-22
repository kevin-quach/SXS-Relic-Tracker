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
  <!-- page-push: slides aside under the Settings drawer and the menu (SideDrawer push). Things fixed to the screen stay outside
       it (a transform would pin them to the column instead), or hide while it's moved (the Settings button). -->
  <div class="page-push flex min-h-dvh flex-col lg:pl-(--sidebar-w)">
    <SiteHeader />
    <RouterView class="flex-1" />
    <SiteFooter />
  </div>
  <MobileMenu />
  <ToastHost />
</template>
