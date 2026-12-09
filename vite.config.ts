import path from 'path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// In development the browser talks to `/api-proxy` on the Vite origin and Vite
// forwards it to VITE_API_URL. The deployed backend only whitelists the production
// app origin for CORS, so without this every API call fails on localhost.
export const DEV_API_PROXY_PATH = '/api-proxy';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiUrl = env.VITE_API_URL ? new URL(env.VITE_API_URL) : null;

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'robots.txt', 'apple-touch-icon.png'],
        manifest: {
          name: 'Tanishra',
          short_name: 'Tanishra',
          description: 'Scratch and win exciting Gold and SIlver prizes!',
          theme_color: '#ffffff',
          background_color: '#ffffff',
          display: 'standalone',
          start_url: '/',
          icons: [
            {
              src: 'web-app-manifest-192x192.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: 'web-app-manifest-512x512.png',
              sizes: '512x512',
              type: 'image/png'
            },
            {
              src: 'web-app-manifest-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ]
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
    server: apiUrl
      ? {
          proxy: {
            [DEV_API_PROXY_PATH]: {
              target: apiUrl.origin,
              changeOrigin: true,
              secure: true,
              rewrite: (p) => p.replace(DEV_API_PROXY_PATH, apiUrl.pathname.replace(/\/$/, '')),
            },
          },
        }
      : undefined,
  };
});
