import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

describe('envConfig (Electron + SQLite)', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env = { ...originalEnv }
    vi.resetModules()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('uses :memory: SQLite and <cwd>/data in test mode', async () => {
    const { default: envConfig } = await import('./envConfig')

    expect(envConfig.Status).toBe('test')
    expect(envConfig.DatabasePath).toBe(':memory:')
    expect(envConfig.LogsDir).toBe(path.join(process.cwd(), 'data', 'logs'))
    expect(envConfig.BackupsDir).toBe(path.join(process.cwd(), 'data', 'backups'))
  })

  it('uses <cwd>/data/database.dev.sqlite in development mode', async () => {
    process.env.NODE_ENV = 'development'
    const { default: envConfig } = await import('./envConfig')

    expect(envConfig.Status).toBe('development')
    expect(envConfig.DatabasePath).toBe(path.join(process.cwd(), 'data', 'database.dev.sqlite'))
  })

  it('uses database.sqlite in production mode', async () => {
    process.env.NODE_ENV = 'production'
    const { default: envConfig } = await import('./envConfig')

    expect(envConfig.Status).toBe('production')
    expect(path.basename(envConfig.DatabasePath)).toBe('database.sqlite')
  })

  it('points UserImg to an existing local asset inside public/', async () => {
    const { default: envConfig } = await import('./envConfig')

    expect(envConfig.UserImg).toBe('/images/default-user.svg')
    const assetPath = path.join(process.cwd(), 'public', envConfig.UserImg)
    expect(fs.existsSync(assetPath)).toBe(true)
  })
})
