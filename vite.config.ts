import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// Tests expect times and dates the British way, whatever the computer they run on.
if (process.env.VITEST) process.env.LC_ALL = 'en_GB.UTF-8';

/**
 * Cloudflare builds a copy of every branch, each at its own address. Only `main` is the real app. Any other shows the
 * sample trip: it isn't given the family's database, so there's nothing to sign in to and nothing to change by mistake.
 */
const branch = process.env.CF_PAGES_BRANCH ?? 'main';

export default defineConfig({
  base: './', // relative paths, so the site works from any address
  envPrefix: branch === 'main' ? 'VITE_' : 'SAMPLE_',
  plugins: [
    react(),
    // Saves the whole app on the phone, so it opens without signal on safari.
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{html,js,css,webp,png,svg,woff2}'],
        navigateFallbackDenylist: [/^\/guide(\/|$)/], // the guide book's own page, which needs internet anyway
        // Streets someone has looked at stay on the phone for six months, so home planning still helps on the trip.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname === 'tile.openstreetmap.org',
            handler: 'CacheFirst',
            options: { cacheName: 'map', expiration: { maxEntries: 2000, maxAgeSeconds: 180 * 24 * 60 * 60 } },
          },
          // Small pictures of places: the ones src/app/keepPhotos.ts saved for our route, and any someone has looked at.
          {
            urlPattern: ({ url }) => url.hostname === 'upload.wikimedia.org' && url.pathname.includes('/500px-'),
            handler: 'CacheFirst',
            options: { cacheName: 'place-photos', matchOptions: { ignoreVary: true } },
          },
        ],
      },
      manifest: {
        name: 'Tanzania Trip',
        short_name: 'Tanzania',
        description: 'Our family trip to Tanzania',
        display: 'standalone',
        background_color: '#f4f4f5',
        theme_color: '#0b6e70',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'jsdom', setupFiles: './src/testSetup.ts' },
});
