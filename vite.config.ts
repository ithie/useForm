import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig(({ command }) => {
  if (command === 'build') {
    return {
      plugins: [vue()],
      build: {
        lib: {
          entry: resolve(__dirname, 'src/index.ts'),
          name: 'UseForm',
          formats: ['es', 'umd'],
          // must match "module", "main" and "exports" in package.json
          fileName: (format: string) => (format === 'es' ? 'use-form.js' : `use-form.${format}.cjs`)
        },
        rollupOptions: {
          external: ['vue'],
          output: {
            globals: {
              vue: 'Vue'
            }
          }
        }
      }
    }
  }

  return {
    plugins: [vue()],
    resolve: {
      alias: {
        useForm: resolve(__dirname, 'src/index.ts')
      }
    }
  }
})
