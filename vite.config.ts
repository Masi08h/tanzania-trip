import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// Tests expect times and dates the British way, whatever the computer they run on.
if (process.env.VITEST) process.env.LC_ALL = 'en_GB.UTF-8';

export default defineConfig({
  base: './', // relative paths, so the site works from any address
  plugins: [
    react(),
    // Saves the whole app on the phone, so it opens without signal on safari.
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{html,js,css,webp,png,svg,woff2}'],
        // Streets someone has looked at stay on the phone for six months, so home planning still helps on the trip.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.hostname === 'tile.openstreetmap.org',
            handler: 'CacheFirst',
            options: { cacheName: 'map', expiration: { maxEntries: 2000, maxAgeSeconds: 180 * 24 * 60 * 60 } },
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
