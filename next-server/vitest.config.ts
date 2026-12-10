import { existsSync } from 'node:fs'
import { loadEnvFile } from 'node:process'
import { defineConfig } from 'vitest/config'

if (existsSync('.env.test')) {
  loadEnvFile('.env.test')
}
    
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    fileParallelism: false
  }
})