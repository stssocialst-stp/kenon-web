/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// The app is served under /front/ (same path as the legacy frontend) so that
// nginx can keep proxying /api and /opensearch on the same origin.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.KENON_BACKEND_URL || 'http://localhost:8000'
  return {
    base: '/front/',
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // Only used when VITE_USE_MOCKS=false: forwards to a real backend.
      proxy: {
        '/api': { target: backend, changeOrigin: true },
        '/opensearch': { target: backend, changeOrigin: true },
      },
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
    },
  }
})
