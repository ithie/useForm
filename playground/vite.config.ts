// vite.config.demo.ts (Für die Demo-App)

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],

  root: __dirname,

  resolve: {
    alias: {
      useForm: resolve(__dirname, '../src/index.ts')
    }
  }
})
