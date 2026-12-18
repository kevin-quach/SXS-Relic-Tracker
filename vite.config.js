import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import Unfonts from 'unplugin-fonts/vite';

// Fonts: the Fontsource files (latin only), as @font-face rules plus <link rel="preload"> in the page's <head>,
// so they download with the HTML instead of after the JavaScript. Each family also gets a fallback system font
// with matched metrics, so if a font is still late the text doesn't jump when it swaps in.
const files = (pkg, prefix, faces) =>
  faces.map((face) => `./node_modules/@fontsource/${pkg}/files/${prefix}-latin-${face}.woff2`);
// Fontsource names files by number (barlow-latin-600-normal); the plugin would read every one as 400.
const fromFileName = (font) => {
  const [, weight, style] = font.basename.match(/-(\d{3})-(normal|italic)$/);
  return { ...font, weight: Number(weight), style };
};

export default defineConfig({
  // Relative asset paths, so dist/ works from any folder or sub-path (e.g. GitHub Pages).
  base: './',
  plugins: [
    vue(),
    tailwindcss(),
    Unfonts({
      custom: {
        display: 'fallback', // a moment (100ms) of invisible text at most, rather than a flash of the fallback
        preload: true,
        injectTo: 'head-prepend',
        // The italic is used too rarely to be worth preloading; it still loads when needed.
        linkFilter: (tags) => tags.filter((t) => !String(t.attrs?.href).includes('italic')),
        families: [
          {
            name: 'Barlow',
            src: files('barlow', 'barlow', ['400-normal', '500-normal', '600-normal', '700-normal']),
            transform: fromFileName,
            fallback: { category: 'sans-serif' },
          },
          {
            name: 'Spectral',
            src: files('spectral', 'spectral', ['600-normal', '600-italic']),
            transform: fromFileName,
            fallback: { category: 'serif' },
          },
          {
            name: 'IBM Plex Mono',
            src: files('ibm-plex-mono', 'ibm-plex-mono', ['500-normal']),
            transform: fromFileName,
            fallback: { category: 'monospace' },
          },
        ],
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.js'],
  },
});
