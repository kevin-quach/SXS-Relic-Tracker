import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative asset paths, so dist/ works from any folder or sub-path (e.g. GitHub Pages).
  base: './',
  plugins: [vue(), tailwindcss()],
  test: {
    include: ['tests/**/*.test.js'],
  },
});
