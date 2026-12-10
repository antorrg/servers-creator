import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import envConfig from './envConfig.js'

describe('envConfig', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('reads NODE_ENV as test during Vitest runs', () => {
    expect(envConfig.Status).toBe('test')
  })

  it('uses APP_ENV when defined and falls back to development', () => {
    delete process.env.APP_ENV
    expect(envConfig.AppEnv).toBe('development')

    process.env.APP_ENV = 'unit'
    expect(envConfig.AppEnv).toBe('unit')
  })

  it('returns fallback silhouette URL when USER_IMG is missing or empty', () => {
    delete process.env.USER_IMG
    expect(envConfig.UserImg).toBe('https://www.gravatar.com/avatar/?d=mp')

    process.env.USER_IMG = ''
    expect(envConfig.UserImg).toBe('https://www.gravatar.com/avatar/?d=mp')
  })

  it('returns USER_IMG when defined in environment', () => {
    process.env.USER_IMG = 'https://cdn.example.com/avatar.png'
    expect(envConfig.UserImg).toBe('https://cdn.example.com/avatar.png')
  })

  it('returns DATABASE_URL when defined and throws when missing', () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/db_test'
    expect(envConfig.DatabaseUrl).toBe('postgresql://user:pass@localhost:5432/db_test')

    delete process.env.DATABASE_URL
    expect(() => envConfig.DatabaseUrl).toThrow('DATABASE_URL')
  })

  it('throws when DATABASE_URL does not end with _test during test runs', () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/test_db'
    expect(() => envConfig.DatabaseUrl).toThrow('Tests can only be run against a "*_test" database')
  })
  })
     