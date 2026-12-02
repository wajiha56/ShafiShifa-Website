import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['logo-192.png', 'logo-512.png'],
        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MiB
          // Large design references and standalone pages are fetched on demand, never pre-cached on install.
          // Pages the server or /public serve on their own (area pages, dashboards, API) must not get the app shell.
          navigateFallbackDenylist: [/^\/api\//, /^\/uc\//, /^\/dashboard\//, /^\/assets\/aistudio\//, /^\/\.well-known\//, /^\/(robots\.txt|sitemap\.xml)$/],
          globIgnores: ['**/assets/aistudio/**', '**/dashboard/**', '**/heritage/photos/README.md'],
          // Self-hosted fonts are cached the first time a page uses them, so they work offline afterwards.
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/fonts/'),
              handler: 'CacheFirst',
              options: {
                cacheName: 'ss-fonts',
                expiration: { maxEntries: 60, maxAgeSeconds: 365 * 24 * 60 * 60 },
              },
            },
          ],
        },
        // Single manifest source: /public/manifest.json (linked in index.html)
        manifest: false,
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      outDir: 'dist',
      target: 'esnext',
      sourcemap: false,
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('react') || id.includes('react-dom') || id.includes('motion')) {
                return 'vendor-react-core';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
              if (id.includes('leaflet')) {
                return 'vendor-leaflet';
              }
              if (id.includes('firebase')) {
                return 'vendor-firebase';
              }
            }
          },
        },
      },
    },
    server: {
      host: '0.0.0.0', // Listen on 0.0.0.0 for containerized environments
      port: 3000,
      allowedHosts: true,
      hmr: process.env.DISABLE_HMR === 'true' ? false : {
        protocol: 'wss',
        clientPort: 443,
      },
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
