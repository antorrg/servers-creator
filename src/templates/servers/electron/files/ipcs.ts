/**
 * userActions logActions userActionTest, logActionTest
 */

export const userIpcs = `import { wrapIpcHandler } from '../configs/errors'
import * as userFeature from '../features/user/index'
import { USER_CHANNELS } from './channels'
import type {
  IpcMainAdapter,
  GetUserByIdPayload,
  CreateUserPayload,
  UpdateUserProfilePayload,
  ChangePasswordPayload,
  UpgradeUserPayload,
  DeleteUserPayload
} from './ipc.types'

export { USER_CHANNELS }

export function registerUserIpc(ipc: IpcMainAdapter): void {
  ipc.handle(
    USER_CHANNELS.GET_ALL,
    wrapIpcHandler(async () => {
      return await userFeature.getAllUsers()
    }, USER_CHANNELS.GET_ALL)
  )

  ipc.handle(
    USER_CHANNELS.GET_BY_ID,
    wrapIpcHandler(async (_event, payload: GetUserByIdPayload) => {
      return await userFeature.getUserById(payload?.userId)
    }, USER_CHANNELS.GET_BY_ID)
  )

  ipc.handle(
    USER_CHANNELS.CREATE,
    wrapIpcHandler(async (_event, payload: CreateUserPayload) => {
      return await userFeature.createUser(payload)
    }, USER_CHANNELS.CREATE)
  )

  ipc.handle(
    USER_CHANNELS.UPDATE_PROFILE,
    wrapIpcHandler(async (_event, payload: UpdateUserProfilePayload) => {
      return await userFeature.updateUserProfile(payload?.userId, payload?.data)
    }, USER_CHANNELS.UPDATE_PROFILE)
  )

  ipc.handle(
    USER_CHANNELS.CHANGE_PASSWORD,
    wrapIpcHandler(async (_event, payload: ChangePasswordPayload) => {
      return await userFeature.changePassword(payload)
    }, USER_CHANNELS.CHANGE_PASSWORD)
  )

  ipc.handle(
    USER_CHANNELS.UPGRADE,
    wrapIpcHandler(async (_event, payload: UpgradeUserPayload) => {
      return await userFeature.upgradeUser(payload?.userId, payload?.data)
    }, USER_CHANNELS.UPGRADE)
  )

  ipc.handle(
    USER_CHANNELS.DELETE,
    wrapIpcHandler(async (_event, payload: DeleteUserPayload) => {
      return await userFeature.deleteUser(payload?.userId)
    }, USER_CHANNELS.DELETE)
  )
}

export function unregisterUserIpc(ipc: IpcMainAdapter): void {
  if (!ipc.removeHandler) return
  for (const channel of Object.values(USER_CHANNELS)) {
    ipc.removeHandler(channel)
  }
}
`

export const logIpcs = `import { wrapIpcHandler } from '../configs/errors'
import { responder } from '../shared/utils/responder'
import * as logFeature from '../features/system-logs/index'
import { LOG_CHANNELS } from './channels'
import type {
  IpcMainAdapter,
  GetAllLogsPayload,
  GetLogByIdPayload,
  UpdateLogPayload,
  DeleteLogPayload
} from './ipc.types'

export { LOG_CHANNELS }

export function registerLogIpc(ipc: IpcMainAdapter): void {
  ipc.handle(
    LOG_CHANNELS.GET_ALL,
    wrapIpcHandler(async (_event, payload?: GetAllLogsPayload) => {
      return await logFeature.getAllLogs(payload)
    }, LOG_CHANNELS.GET_ALL)
  )

  ipc.handle(
    LOG_CHANNELS.GET_BY_ID,
    wrapIpcHandler(async (_event, payload: GetLogByIdPayload) => {
      return await logFeature.getLogById(payload?.id)
    }, LOG_CHANNELS.GET_BY_ID)
  )

  ipc.handle(
    LOG_CHANNELS.UPDATE,
    wrapIpcHandler(async (_event, payload: UpdateLogPayload) => {
      const result = await logFeature.updateLog(payload?.id, payload?.data)
      return responder(true, result.data, result.message)
    }, LOG_CHANNELS.UPDATE)
  )

  ipc.handle(
    LOG_CHANNELS.DELETE,
    wrapIpcHandler(async (_event, payload: DeleteLogPayload) => {
      return await logFeature.deleteLog(payload?.id)
    }, LOG_CHANNELS.DELETE)
  )

  ipc.handle(
    LOG_CHANNELS.DELETE_ALL,
    wrapIpcHandler(async () => {
      return await logFeature.deleteAllLogs()
    }, LOG_CHANNELS.DELETE_ALL)
  )
}

export function unregisterLogIpc(ipc: IpcMainAdapter): void {
  if (!ipc.removeHandler) return
  for (const channel of Object.values(LOG_CHANNELS)) {
    ipc.removeHandler(channel)
  }
}
`

export const userIpcsTest = `import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockUserService = vi.hoisted(() => ({
  getAllUsers: vi.fn(),
  getUserById: vi.fn(),
  registerUser: vi.fn(),
  updateProfile: vi.fn(),
  changePassword: vi.fn(),
  upgradeUser: vi.fn(),
  deleteUser: vi.fn()
}))

vi.mock('../shared/dependencies', () => ({
  userService: mockUserService
}))

vi.mock('../configs/logger', () => ({
  default: {
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn()
  }
}))

import { registerUserIpc, unregisterUserIpc, USER_CHANNELS } from './user.ipc'
import { createMockIpcMain } from './testHelpers/mockIpcMain.help'
import { throwError, ERROR_CODE } from '../configs/errors'

const VALID_UUID = '0195a3b0-1234-7000-8000-123456789abc'

describe('User IPC Handlers', () => {
  const ipc = createMockIpcMain()

  beforeEach(() => {
    vi.clearAllMocks()
    ipc.clear()
    registerUserIpc(ipc)
  })

  it('registers all USER_CHANNELS and unregisters cleanly', () => {
    expect(ipc.channels).toEqual(Object.values(USER_CHANNELS))
    unregisterUserIpc(ipc)
    expect(ipc.channels).toEqual([])
  })

  it('user:getAll returns ok response with users', async () => {
    const users = [{ id: VALID_UUID, email: 'a@b.com', role: 'USER', name: 'A', nickname: 'a', picture: '', enabled: true }]
    mockUserService.getAllUsers.mockResolvedValue(users)

    const res = await ipc.invoke(USER_CHANNELS.GET_ALL)

    expect(res).toEqual({ ok: true, data: users })
  })

  it('user:getById validates UUID payload and returns user', async () => {
    const user = { id: VALID_UUID, email: 'a@b.com', role: 'USER', name: 'A', nickname: 'a', picture: '', enabled: true }
    mockUserService.getUserById.mockResolvedValue(user)

    const res = await ipc.invoke(USER_CHANNELS.GET_BY_ID, { userId: VALID_UUID })

    expect(mockUserService.getUserById).toHaveBeenCalledWith(VALID_UUID)
    expect(res).toEqual({ ok: true, data: user })
  })

  it('user:getById returns VALIDATION_ERROR when UUID is invalid', async () => {
    const res = await ipc.invoke(USER_CHANNELS.GET_BY_ID, { userId: 'not-a-uuid' })

    expect(mockUserService.getUserById).not.toHaveBeenCalled()
    expect(res).toEqual({
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'Invalid UUID format',
      details: [{ path: '', message: 'Invalid UUID format' }]
    })
  })

  it('user:create trims input and calls registerUser', async () => {
    const created = { id: VALID_UUID, email: 'test@example.com', role: 'USER', name: 'Falta completar', nickname: 'test', picture: '', enabled: true }
    mockUserService.registerUser.mockResolvedValue(created)

    const res = await ipc.invoke(USER_CHANNELS.CREATE, {
      email: '  test@example.com  ',
      password: '  secret123  '
    })

    expect(mockUserService.registerUser).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'secret123'
    })
    expect(res).toEqual({ ok: true, data: created })
  })

  it('user:create rejects invalid email via Zod', async () => {
    const res = await ipc.invoke(USER_CHANNELS.CREATE, {
      email: 'bad-email',
      password: 'secret'
    })

    expect(mockUserService.registerUser).not.toHaveBeenCalled()
    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.code).toBe('VALIDATION_ERROR')
      expect(res.message).toBe('email: Invalid email format')
    }
  })

  it('user:updateProfile validates { userId, data } payload', async () => {
    const updated = { id: VALID_UUID, email: 'a@b.com', role: 'USER', name: 'New', nickname: 'nick', picture: '', enabled: true }
    mockUserService.updateProfile.mockResolvedValue(updated)

    const res = await ipc.invoke(USER_CHANNELS.UPDATE_PROFILE, {
      userId: VALID_UUID,
      data: {
        email: ' a@b.com ',
        name: ' New ',
        nickname: ' nick ',
        picture: ''
      }
    })

    expect(mockUserService.updateProfile).toHaveBeenCalledWith(VALID_UUID, {
      email: 'a@b.com',
      name: 'New',
      nickname: 'nick',
      picture: ''
    })
    expect(res).toEqual({ ok: true, data: updated })
  })

  it('user:changePassword forwards validated payload', async () => {
    const updated = { id: VALID_UUID, email: 'a@b.com', role: 'USER', name: 'A', nickname: 'a', picture: '', enabled: true }
    mockUserService.changePassword.mockResolvedValue(updated)

    const res = await ipc.invoke(USER_CHANNELS.CHANGE_PASSWORD, {
      id: VALID_UUID,
      password: 'old',
      newPassword: 'new'
    })

    expect(mockUserService.changePassword).toHaveBeenCalledWith({
      id: VALID_UUID,
      password: 'old',
      newPassword: 'new'
    })
    expect(res).toEqual({ ok: true, data: updated })
  })

  it('user:upgrade validates { userId, data } payload', async () => {
    const upgraded = { id: VALID_UUID, email: 'a@b.com', role: 'ADMIN', name: 'A', nickname: 'a', picture: '', enabled: true }
    mockUserService.upgradeUser.mockResolvedValue(upgraded)

    const res = await ipc.invoke(USER_CHANNELS.UPGRADE, {
      userId: VALID_UUID,
      data: { role: ' ADMIN ', enabled: true }
    })

    expect(mockUserService.upgradeUser).toHaveBeenCalledWith(VALID_UUID, {
      role: 'ADMIN',
      enabled: true
    })
    expect(res).toEqual({ ok: true, data: upgraded })
  })

  it('user:delete wraps service errors via wrapIpcHandler', async () => {
    mockUserService.deleteUser.mockImplementation(async () => {
      throwError(ERROR_CODE.NOT_FOUND, 'User not found')
    })

    const res = await ipc.invoke(USER_CHANNELS.DELETE, { userId: VALID_UUID })

    expect(res).toEqual({
      ok: false,
      code: 'NOT_FOUND',
      message: 'User not found'
    })
  })
})

` 

export const logIpcsTest = `import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockLoggerServiceDb = vi.hoisted(() => ({
  getAll: vi.fn(),
  getById: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  deleteAll: vi.fn()
}))

vi.mock('../configs/logger/LoggerServiceDb', () => ({
  loggerServiceDb: mockLoggerServiceDb
}))

vi.mock('../configs/logger', () => ({
  default: {
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn()
  }
}))

import { registerLogIpc, unregisterLogIpc, LOG_CHANNELS } from './log.ipc'
import { createMockIpcMain } from './testHelpers/mockIpcMain.help'
import { throwError, ERROR_CODE } from '../configs/errors'

const VALID_UUID = '0195a3b0-1234-7000-8000-123456789abc'

describe('Log IPC Handlers', () => {
  const ipc = createMockIpcMain()

  beforeEach(() => {
    vi.clearAllMocks()
    ipc.clear()
    registerLogIpc(ipc)
  })

  it('registers all LOG_CHANNELS and unregisters cleanly', () => {
    expect(ipc.channels).toEqual(Object.values(LOG_CHANNELS))
    unregisterLogIpc(ipc)
    expect(ipc.channels).toEqual([])
  })

  it('logs:getAll applies default query options and returns paginated logs', async () => {
    const paginated = {
      info: { total: 0, page: 1, limit: 5, totalPages: 0 },
      data: []
    }
    mockLoggerServiceDb.getAll.mockResolvedValue(paginated)

    const res = await ipc.invoke(LOG_CHANNELS.GET_ALL)

    expect(mockLoggerServiceDb.getAll).toHaveBeenCalledWith({
      page: 1,
      limit: 5,
      searchField: 'levelName',
      search: '',
      sortBy: 'id',
      order: 'DESC'
    })
    expect(res).toEqual({ ok: true, data: paginated })
  })

  it('logs:getAll normalizes lowercase order and trims search', async () => {
    const paginated = {
      info: { total: 1, page: 2, limit: 10, totalPages: 1 },
      data: []
    }
    mockLoggerServiceDb.getAll.mockResolvedValue(paginated)

    const res = await ipc.invoke(LOG_CHANNELS.GET_ALL, {
      page: 2,
      limit: 10,
      searchField: 'message',
      search: '  timeout  ',
      sortBy: 'createdAt',
      order: 'asc'
    })

    expect(mockLoggerServiceDb.getAll).toHaveBeenCalledWith({
      page: 2,
      limit: 10,
      searchField: 'message',
      search: 'timeout',
      sortBy: 'createdAt',
      order: 'ASC'
    })
    expect(res).toEqual({ ok: true, data: paginated })
  })

  it('logs:getAll rejects disallowed searchField via Zod', async () => {
    const res = await ipc.invoke(LOG_CHANNELS.GET_ALL, {
      searchField: 'password',
      search: 'secret'
    })

    expect(mockLoggerServiceDb.getAll).not.toHaveBeenCalled()
    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.code).toBe('VALIDATION_ERROR')
      expect(res.details).toBeDefined()
    }
  })

  it('logs:getById validates { id } payload and returns log', async () => {
    const log = { id: VALID_UUID, levelName: 'ERROR', levelCode: 50, message: 'Boom', pid: 1, time: 1000, hostname: 'host', keep: false }
    mockLoggerServiceDb.getById.mockResolvedValue(log)

    const res = await ipc.invoke(LOG_CHANNELS.GET_BY_ID, { id: VALID_UUID })

    expect(mockLoggerServiceDb.getById).toHaveBeenCalledWith(VALID_UUID)
    expect(res).toEqual({ ok: true, data: log })
  })

  it('logs:update validates { id, data } payload and preserves message', async () => {
    const updatedLog = { id: VALID_UUID, levelName: 'ERROR', levelCode: 50, message: 'Boom', pid: 1, time: 1000, hostname: 'host', keep: true }
    mockLoggerServiceDb.update.mockResolvedValue({
      message: 'Log updated successfully',
      data: updatedLog
    })

    const res = await ipc.invoke(LOG_CHANNELS.UPDATE, {
      id: VALID_UUID,
      data: { keep: true }
    })

    expect(mockLoggerServiceDb.update).toHaveBeenCalledWith(VALID_UUID, { keep: true })
    expect(res).toEqual({
      ok: true,
      data: updatedLog,
      message: 'Log updated successfully'
    })
  })

  it('logs:delete handles NOT_FOUND from service', async () => {
    mockLoggerServiceDb.delete.mockImplementation(async () => {
      throwError(ERROR_CODE.NOT_FOUND, \`Log with ID \${VALID_UUID} not found\`)
    })

    const res = await ipc.invoke(LOG_CHANNELS.DELETE, { id: VALID_UUID })

    expect(res).toEqual({
      ok: false,
      code: 'NOT_FOUND',
      message: \`Log with ID \${VALID_UUID} not found\`
    })
  })

  it('logs:deleteAll calls deleteAll and returns confirmation', async () => {
    mockLoggerServiceDb.deleteAll.mockResolvedValue('Logs deleted successfully')

    const res = await ipc.invoke(LOG_CHANNELS.DELETE_ALL)

    expect(res).toEqual({
      ok: true,
      data: 'Logs deleted successfully'
    })
  })
})
`
export const channels = `export const USER_CHANNELS = {
  GET_ALL: 'user:getAll',
  GET_BY_ID: 'user:getById',
  CREATE: 'user:create',
  UPDATE_PROFILE: 'user:updateProfile',
  CHANGE_PASSWORD: 'user:changePassword',
  UPGRADE: 'user:upgrade',
  DELETE: 'user:delete'
} as const

export const LOG_CHANNELS = {
  GET_ALL: 'logs:getAll',
  GET_BY_ID: 'logs:getById',
  UPDATE: 'logs:update',
  DELETE: 'logs:delete',
  DELETE_ALL: 'logs:deleteAll'
} as const

export const ALL_IPC_CHANNELS = [
  ...Object.values(USER_CHANNELS),
  ...Object.values(LOG_CHANNELS)
] as const

export type UserChannel = (typeof USER_CHANNELS)[keyof typeof USER_CHANNELS]
export type LogChannel = (typeof LOG_CHANNELS)[keyof typeof LOG_CHANNELS]
export type IpcChannel = (typeof ALL_IPC_CHANNELS)[number]
`
export const mockIpcMainHelp = `import type { IpcMainAdapter } from '../ipc.types'
import type { IpcResponse } from '../../shared/utils/responder'

type RegisteredHandler = (event: unknown, ...args: unknown[]) => Promise<unknown> | unknown

export interface MockIpcMain extends IpcMainAdapter {
  readonly channels: string[]
  invoke<T = unknown>(channel: string, payload?: unknown): Promise<IpcResponse<T>>
  clear(): void
}

/**
 * Simulador liviano en memoria de \`ipcMain\` / \`ipcRenderer.invoke\`
 * para ejecutar tests unitarios y E2E en Vitest sin necesitar el binario de Electron.
 */
export function createMockIpcMain(): MockIpcMain {
  const handlers = new Map<string, RegisteredHandler>()

  return {
    get channels() {
      return [...handlers.keys()]
    },
    handle(channel, listener) {
      if (handlers.has(channel)) {
        throw new Error(\`Attempted to register a second handler for '\${channel}'\`)
      }
      handlers.set(channel, listener)
    },
    removeHandler(channel) {
      handlers.delete(channel)
    },
    async invoke<T = unknown>(channel: string, payload?: unknown): Promise<IpcResponse<T>> {
      const handler = handlers.get(channel)
      if (!handler) {
        throw new Error(\`No handler registered for IPC channel '\${channel}'\`)
      }
      const fakeEvent = { sender: { id: 1 } }
      return (await handler(fakeEvent, payload)) as IpcResponse<T>
    },
    clear() {
      handlers.clear()
    }
  }
}
`

export const ipcTypes = `import type { IpcInvokeEvent } from '../configs/errors.js'
import type {
  CreateUserInput,
  UpdateProfileInput,
  ChangePasswordInput,
  UpgradeUserInput
} from '../features/user/userSchema.js'
import type { LogQueryInput, UpdateLogInput } from '../features/system-logs/logSchema.js'

/**
 * Minimal contract compatible with \`Electron.IpcMain\` (\`ipcMain\` from \`'electron'\`)
 * and \`createMockIpcMain()\` for unit/E2E tests without requiring the Electron binary.
 */
export interface IpcMainAdapter {
  handle(
    channel: string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Compatible with Electron.IpcMain.handle signature
    listener: (event: IpcInvokeEvent, ...args: any[]) => Promise<unknown> | unknown
  ): void
  removeHandler?(channel: string): void
}

// ==========================================
// USER IPC PAYLOAD TYPES (single payload object)
// ==========================================

export interface GetUserByIdPayload {
  userId: string
}

export type CreateUserPayload = CreateUserInput

export interface UpdateUserProfilePayload {
  userId: string
  data: UpdateProfileInput
}

export type ChangePasswordPayload = ChangePasswordInput

export interface UpgradeUserPayload {
  userId: string
  data: UpgradeUserInput
}

export interface DeleteUserPayload {
  userId: string
}

// ==========================================
// LOG IPC PAYLOAD TYPES (single payload object)
// ==========================================

export type GetAllLogsPayload = LogQueryInput | undefined

export interface GetLogByIdPayload {
  id: string
}

export interface UpdateLogPayload {
  id: string
  data: UpdateLogInput
}

export interface DeleteLogPayload {
  id: string
}
`