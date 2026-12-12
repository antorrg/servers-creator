import path from 'node:path'
import { createRequire } from 'node:module'

const isTest = process.env.NODE_ENV === 'test'
const isDev = process.env.NODE_ENV === 'development'

const Status = isDev ? 'development' : isTest ? 'test' : 'production'

function getUserDataPath(): string {
  try {
    const req = createRequire(import.meta.url)
    const electron = req('electron') as { app?: { getPath?: (name: string) => string } }
    if (electron?.app?.getPath) return electron.app.getPath('userData')
  } catch {
    // Ejecutando fuera de Electron (p. ej. Vitest)
  }
  return path.resolve(process.cwd(), 'data')
}

const dataDir = isDev || isTest
  ? path.resolve(process.cwd(), 'data')
  : getUserDataPath()

const databaseName = isDev ? 'database.dev.sqlite' : 'database.sqlite'

const envConfig = {
  Status,
  UserImg: '/images/default-user.svg',
  DatabasePath: isTest ? ':memory:' : path.join(dataDir, databaseName),
  LogsDir: path.join(dataDir, 'logs'),
  BackupsDir: path.join(dataDir, 'backups')
} as const

export default envConfig
