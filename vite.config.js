import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  // GitHub Pages for this repo serves the master branch root as static files, so
  // the BUILT site has to live at the repo root. That means the source entry
  // cannot also be ./index.html - it lives in app/ instead, and `npm run deploy`
  // copies the build output over the root. See README "Deployment".
  root: path.join(ROOT, 'app'),
  publicDir: path.join(ROOT, 'public'),
  base: '/',
  plugins: [react()],
  resolve: {
    // app/index.html loads ../src/main.jsx. The build resolves that on disk, but
    // the dev server only sees the URL /src/main.jsx, which is above the Vite
    // root; without this it answers with the HTML fallback and the page is blank.
    alias: [{ find: /^\/src\//, replacement: `${path.join(ROOT, 'src')}/` }],
  },
  build: {
    outDir: path.join(ROOT, 'dist'),
    emptyOutDir: true,
    sourcemap: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
      },
    },
    assetsInlineLimit: 2048,
    // The page has one inline script and no dynamic imports, so there is
    // nothing to preload and no need to ship the polyfill for it.
    modulePreload: { polyfill: false },
  },
  server: {
    port: 5173,
    fs: {
      // src/ and portfolio-data.json sit above the Vite root.
      allow: [ROOT],
    },
  },
  preview: {
    port: 4173,
  },
});
