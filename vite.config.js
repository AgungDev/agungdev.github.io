import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiBaseUrl = (env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '')

  return {
    base: '/',
    plugins: [react()],
    server: {
      proxy: {
        '/api': { target: apiBaseUrl, changeOrigin: true },
        '/media': { target: apiBaseUrl, changeOrigin: true },
      },
    },
  }
})
