import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mdx from '@mdx-js/rollup'
import { setupSyncServer } from './server/sync.js'

export default defineConfig({
  server: {
    host: true,
    port: 5173,
    strictPort: true,
  },
  plugins: [
    { enforce: 'pre' as const, ...mdx() },
    react(),
    tailwindcss(),
    {
      name: 'presentation-sync',
      configureServer(server) {
        setupSyncServer(server)
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  assetsInclude: ['**/*.yaml'],
})
