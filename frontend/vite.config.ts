import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // In Docker the app is bind-mounted from the host and node_modules is an
  // anonymous (root-owned) volume, so the non-root `node` user cannot write
  // Vite's default cache at node_modules/.vite. VITE_CACHE_DIR points it at a
  // writable path (/tmp/.vite) in the dev container; unset = Vite's default.
  cacheDir: process.env.VITE_CACHE_DIR || undefined,
  build: {
    target: 'es2022',
    // Modern browsers all support modulepreload; skip the ~1.5 kB polyfill.
    modulePreload: { polyfill: false },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) {
            return 'vendor-react'
          }
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    // Pre-transform the entry modules on start so the first browser request in
    // the dev container does not wait for the whole graph to compile.
    warmup: {
      clientFiles: ['./src/main.tsx', './src/App.tsx'],
    },
    watch: {
      usePolling: process.env.CHOKIDAR_USEPOLLING === 'true',
    },
  },
})
