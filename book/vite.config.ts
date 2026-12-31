import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** The guide book's download page. It's built after the app, into its `guide` folder, and isn't part of what the app saves for offline. */
export default defineConfig({
  root: 'book/download',
  base: './',
  publicDir: false, // the app's build has already copied public/guide
  plugins: [react()],
  build: { outDir: '../../dist/guide', emptyOutDir: false },
});
