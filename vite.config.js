// vite.config.js

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // All the tailwind settings have been moved to tailwind.config.js
  plugins: [react(), tailwindcss()],
})