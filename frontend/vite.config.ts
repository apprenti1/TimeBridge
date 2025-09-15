import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    allowedHosts: [
      'localhost',
      '192.168.0.195',
      '.ngrok-free.app',
      '.ngrok.io',
      '620f198ace99.ngrok-free.app'
    ]
  },
  define: {
    global: 'globalThis',
  },
})
