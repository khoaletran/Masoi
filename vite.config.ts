import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icons/wolfhost-mark.svg',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'backgrounds/night_village.jpg',
        'backgrounds/dawn_village.jpg',
      ],
      manifest: {
        name: 'WolfHost – Quản Trò Ma Sói Tự Động',
        short_name: 'WolfHost',
        description:
          'Ứng dụng quản trò Ma Sói tự động một thiết bị dành cho bộ bài vật lý Ultimate Werewolf Deluxe Edition 92 lá.',
        theme_color: '#101218',
        background_color: '#101218',
        display: 'standalone',
        orientation: 'portrait',
        lang: 'vi',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/icons/wolfhost-mark.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,svg,woff2}'],
        navigateFallback: '/index.html',
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
