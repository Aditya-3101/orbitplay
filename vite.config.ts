import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import {visualizer} from 'rollup-plugin-visualizer'

export default defineConfig({
  plugins: [react(), 
    tailwindcss(),
    visualizer({
      open:true,
      gzipSize:true,
      brotliSize:true
    })
  ],

  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    css: true,
    typecheck:{
      tsconfig:'./tsconfig.test.json'
    }
  },
    server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
})