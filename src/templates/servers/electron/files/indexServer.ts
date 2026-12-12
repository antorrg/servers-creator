export const indexServer = `import { createRequire } from 'node:module'
import { startUp, closeDatabase } from './configs/database.js'
import { registerUserIpc, unregisterUserIpc } from './ipc/user.ipc.js'
import { registerLogIpc, unregisterLogIpc } from './ipc/log.ipc.js'
import { ALL_IPC_CHANNELS, USER_CHANNELS, LOG_CHANNELS } from './ipc/channels.js'
import type { IpcMainAdapter } from './ipc/ipc.types.js'

export { ALL_IPC_CHANNELS, USER_CHANNELS, LOG_CHANNELS }
export type { IpcMainAdapter }

const ipcRegistrars = [registerUserIpc, registerLogIpc]
const ipcUnregistrars = [unregisterUserIpc, unregisterLogIpc]

function resolveDefaultIpcMain(): IpcMainAdapter {
  try {
    const req = createRequire(import.meta.url)
    const electron = req('electron') as { ipcMain?: IpcMainAdapter }
    if (electron?.ipcMain) {
      return electron.ipcMain
    }
  } catch {
    // Running outside Electron
  }
  throw new Error(
    'Electron ipcMain is not available. Pass an IpcMainAdapter (e.g. Electron ipcMain or createMockIpcMain()) explicitly.'
  )
}

/**
 * Registers all backend IPC channels on Electron's main process.
 */
export function registerAllIpc(ipcMain?: IpcMainAdapter): void {
  const target = ipcMain ?? resolveDefaultIpcMain()
  for (const register of ipcRegistrars) {
    register(target)
  }
}

/**
 * Removes all registered IPC handlers (useful in tests or module reloads).
 */
export function unregisterAllIpc(ipcMain?: IpcMainAdapter): void {
  const target = ipcMain ?? resolveDefaultIpcMain()
  for (const unregister of ipcUnregistrars) {
    unregister(target)
  }
}

export interface BootstrapElectronOptions {
  /** Electron \`ipcMain\` instance (or a mock in tests). */
  ipcMain?: IpcMainAdapter
  /** Syncs SQLite tables on startup (defaults to \`true\`). */
  syncDb?: boolean
  /** Recreates tables in dev/test (ignored in production). */
  rewrite?: boolean
}

/**
 * Single entrypoint to bootstrap the backend from \`electron/main.ts\`.
 */
export async function bootstrapElectronServer(
  options: BootstrapElectronOptions = {}
): Promise<void> {
  const { ipcMain, syncDb = true, rewrite = false } = options

  await startUp(syncDb, rewrite)
  registerAllIpc(ipcMain)
}

/**
 * Closes the SQLite connection and unregisters IPC channels (call on \`before-quit\`).
 */
export async function shutdownElectronServer(ipcMain?: IpcMainAdapter): Promise<void> {
  if (ipcMain) {
    unregisterAllIpc(ipcMain)
  }
  await closeDatabase()
}
`

export const indexServerTest = `import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import {
  bootstrapElectronServer,
  shutdownElectronServer,
  ALL_IPC_CHANNELS,
  USER_CHANNELS,
  LOG_CHANNELS
} from './index.server.js'
import { createMockIpcMain } from './ipc/testHelpers/mockIpcMain.help.js'
import { loggerServiceDb, LogLevel } from './configs/logger/LoggerServiceDb.js'
import { UuidHandler } from './shared/utils/UuidHandler.js'

describe('Electron Server E2E (SQLite :memory: + IPC)', () => {
  const ipc = createMockIpcMain()

  beforeAll(async () => {
    await bootstrapElectronServer({
      ipcMain: ipc,
      syncDb: true,
      rewrite: true
    })
  })

  afterAll(async () => {
    await shutdownElectronServer(ipc)
  })

  it('registers all IPC channels via bootstrapElectronServer', () => {
    expect(ipc.channels).toEqual([...ALL_IPC_CHANNELS])
  })

  it('runs full User CRUD + validation + OWNER protection over IPC against SQLite', async () => {
    // 1. Invalid email rejected by Zod
    const invalidRes = await ipc.invoke(USER_CHANNELS.CREATE, {
      email: 'not-an-email',
      password: '   '
    })
    expect(invalidRes.ok).toBe(false)
    if (!invalidRes.ok) {
      expect(invalidRes.code).toBe('VALIDATION_ERROR')
    }

    // 2. Create user
    const createRes = await ipc.invoke<{ id: string; email: string; role: string }>(
      USER_CHANNELS.CREATE,
      { email: 'electron@example.com', password: 'Password123!' }
    )
    expect(createRes.ok).toBe(true)
    if (!createRes.ok) throw new Error('Expected user creation to succeed')
    const userId = createRes.data.id

    // 3. Get by ID
    const getRes = await ipc.invoke<{ id: string; email: string }>(USER_CHANNELS.GET_BY_ID, {
      userId
    })
    expect(getRes.ok).toBe(true)
    if (getRes.ok) {
      expect(getRes.data.email).toBe('electron@example.com')
    }

    // 4. Update profile
    const updateRes = await ipc.invoke<{ name: string; nickname: string }>(
      USER_CHANNELS.UPDATE_PROFILE,
      {
        userId,
        data: {
          email: 'electron@example.com',
          name: 'Ada Electron',
          nickname: 'ada',
          picture: 'https://picsum.photos/200'
        }
      }
    )
    expect(updateRes.ok).toBe(true)
    if (updateRes.ok) {
      expect(updateRes.data.name).toBe('Ada Electron')
    }

    // 5. Change password (wrong then valid)
    const badPwd = await ipc.invoke(USER_CHANNELS.CHANGE_PASSWORD, {
      id: userId,
      password: 'WrongPassword!',
      newPassword: 'NewPassword456!'
    })
    expect(badPwd.ok).toBe(false)
    if (!badPwd.ok) {
      expect(badPwd.code).toBe('INVALID_INPUT')
    }

    const okPwd = await ipc.invoke(USER_CHANNELS.CHANGE_PASSWORD, {
      id: userId,
      password: 'Password123!',
      newPassword: 'NewPassword456!'
    })
    expect(okPwd.ok).toBe(true)

    // 6. Illegal role rejected
    const badRole = await ipc.invoke(USER_CHANNELS.UPGRADE, {
      userId,
      data: { role: 'SUPERADMIN', enabled: true }
    })
    expect(badRole.ok).toBe(false)
    if (!badRole.ok) {
      expect(badRole.code).toBe('ROLE_NOT_ALLOWED')
    }

    // 7. Delete user and verify second delete returns NOT_FOUND
    const delRes = await ipc.invoke<string>(USER_CHANNELS.DELETE, { userId })
    expect(delRes.ok).toBe(true)

    const delAgain = await ipc.invoke(USER_CHANNELS.DELETE, { userId })
    expect(delAgain.ok).toBe(false)
    if (!delAgain.ok) {
      expect(delAgain.code).toBe('NOT_FOUND')
    }
  })

  it('runs Log queries, keep flag protection, and cleanup over IPC against SQLite', async () => {
    const tempLog = await loggerServiceDb.create({
      id: UuidHandler.createUuid(),
      levelName: LogLevel.INFO,
      levelCode: 30,
      message: 'Electron temporary log',
      type: 'TEST',
      contexts: ['e2e'],
      pid: process.pid,
      time: Date.now(),
      hostname: 'localhost',
      keep: false
    })

    const keptLog = await loggerServiceDb.create({
      id: UuidHandler.createUuid(),
      levelName: LogLevel.ERROR,
      levelCode: 50,
      message: 'Electron kept log',
      type: 'TEST',
      contexts: ['e2e'],
      pid: process.pid,
      time: Date.now(),
      hostname: 'localhost',
      keep: true
    })

    const searchRes = await ipc.invoke<{ info: { total: number }; data: unknown[] }>(
      LOG_CHANNELS.GET_ALL,
      {
        page: 1,
        limit: 10,
        searchField: 'message',
        search: 'Electron',
        sortBy: 'createdAt',
        order: 'DESC'
      }
    )
    expect(searchRes.ok).toBe(true)
    if (searchRes.ok) {
      expect(searchRes.data.info.total).toBe(2)
    }

    // Clean deletes keep: false and preserves keep: true
    const cleanRes = await ipc.invoke(LOG_CHANNELS.DELETE_ALL)
    expect(cleanRes.ok).toBe(true)

    const tempAfter = await ipc.invoke(LOG_CHANNELS.GET_BY_ID, { id: tempLog.id })
    expect(tempAfter.ok).toBe(false)
    if (!tempAfter.ok) {
      expect(tempAfter.code).toBe('NOT_FOUND')
    }

    const keptAfter = await ipc.invoke<{ id: string; keep: boolean }>(LOG_CHANNELS.GET_BY_ID, {
      id: keptLog.id
    })
    expect(keptAfter.ok).toBe(true)
    if (keptAfter.ok) {
      expect(keptAfter.data.keep).toBe(true)
    }
  })
})
`

export const defaultUserSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
  <rect width="128" height="128" rx="64" fill="#1e293b"/>
  <circle cx="64" cy="48" r="22" fill="#94a3b8"/>
  <path d="M24 112c4-22 20-34 40-34s36 12 40 34" fill="#94a3b8"/>
</svg>
`
