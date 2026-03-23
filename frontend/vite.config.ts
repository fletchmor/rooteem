import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
    proxy: {
      '/api': process.env.VITE_API_URL || 'http://localhost:3001',
    },
    watch: {
      usePolling: true,
    },
  },
})
