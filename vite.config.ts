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
        // src/sw.ts is our own worker (roster offline copy with saved-at stamps); src/lib/registerSw.ts registers it.
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        injectRegister: false,
        includeAssets: ['logo-192.png', 'logo-512.png'],
        injectManifest: {
          rollupFormat: 'iife',
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globIgnores: ['**/assets/aistudio/**', '**/assets/firebase-lazy-*.js', '**/dashboard/**', '**/heritage/photos/README.md'],
        },
        // Single manifest source: /public/manifest.json (linked in index.html)
        manifest: false,
      })
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    optimizeDeps: {
      // Pre-bundle all client dependencies (including lazily imported Firebase & qrcode)
      // upfront so Vite never re-optimizes mid-session and bumps browserHash while HMR is disabled,
      // which would otherwise load two copies of React with mismatched ?v= query hashes.
      include: [
        'react',
        'react-dom',
        'react-dom/client',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'lucide-react',
        '@supabase/supabase-js',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
        'qrcode',
      ],
    },
    build: {
      outDir: 'dist',
      target: 'esnext',
      sourcemap: false,
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Lazy screens (heritage, modals, extended departments) get their own chunks from their dynamic imports.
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
                return 'firebase-lazy';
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
