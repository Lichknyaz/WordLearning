import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Настройка для Capacitor - базовый путь для Android
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
})

