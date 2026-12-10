/**
 * userActions logActions userActionTest, logActionTest
 */

export const userActions = `'use server'

import { withErrorHandler } from '../configs/errors.js'
import { responder } from '../shared/utils/responder.js'
import * as userFeature from '../features/user/index.js'
import type {
  CreateUserInput,
  UpdateProfileInput,
  ChangePasswordInput,
  UpgradeUserInput
} from '../features/user/userSchema.js'

export async function getAllUsersAction() {
  return await withErrorHandler(async () => {
    const result = await userFeature.getAllUsers()
    return responder(true, result)
  }, 'getAllUsersAction')
}

export async function getUserByIdAction(userId: string) {
  return await withErrorHandler(async () => {
    const result = await userFeature.getUserById(userId)
    return responder(true, result)
  }, 'getUserByIdAction')
}

export async function createUserAction(data: CreateUserInput) {
  return await withErrorHandler(async () => {
    const result = await userFeature.createUser(data)
    return responder(true, result)
  }, 'createUserAction')
}

export async function updateUserProfileAction(
  userId: string,
  data: UpdateProfileInput
) {
  return await withErrorHandler(async () => {
    const result = await userFeature.updateUserProfile(userId, data)
    return responder(true, result)
  }, 'updateUserProfileAction')
}

export async function changePasswordAction(data: ChangePasswordInput) {
  return await withErrorHandler(async () => {
    const result = await userFeature.changePassword(data)
    return responder(true, result)
  }, 'changePasswordAction')
}

export async function upgradeUserAction(
  userId: string,
  data: UpgradeUserInput
) {
  return await withErrorHandler(async () => {
    const result = await userFeature.upgradeUser(userId, data)
    return responder(true, result)
  }, 'upgradeUserAction')
}

export async function deleteUserAction(userId: string) {
  return await withErrorHandler(async () => {
    const result = await userFeature.deleteUser(userId)
    return responder(true, result)
  }, 'deleteUserAction')
}
`

export const logActions = `'use server'

import { withErrorHandler } from '../configs/errors.js'
import { responder } from '../shared/utils/responder.js'
import * as logFeature from '../features/system-logs/index.js'
import type { LogQueryInput, UpdateLogInput } from '../features/system-logs/logSchema.js'

export async function getAllLogsAction(query?: LogQueryInput) {
  return await withErrorHandler(async () => {
    const result = await logFeature.getAllLogs(query)
    return responder(true, result)
  }, 'getAllLogsAction')
}

export async function getLogByIdAction(id: string) {
  return await withErrorHandler(async () => {
    const result = await logFeature.getLogById(id)
    return responder(true, result)
  }, 'getLogByIdAction')
}

export async function updateLogAction(id: string, data: UpdateLogInput) {
  return await withErrorHandler(async () => {
    const result = await logFeature.updateLog(id, data)
    return responder(true, result.data, result.message)
  }, 'updateLogAction')
}

export async function deleteLogAction(id: string) {
  return await withErrorHandler(async () => {
    const result = await logFeature.deleteLog(id)
    return responder(true, result)
  }, 'deleteLogAction')
}

export async function deleteAllLogsAction() {
  return await withErrorHandler(async () => {
    const result = await logFeature.deleteAllLogs()
    return responder(true, result)
  }, 'deleteAllLogsAction')
}
`

export const userActionTest = `import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockUserService = vi.hoisted(() => ({
  getAllUsers: vi.fn(),
  getUserById: vi.fn(),
  registerUser: vi.fn(),
  updateProfile: vi.fn(),
  changePassword: vi.fn(),
  upgradeUser: vi.fn(),
  deleteUser: vi.fn()
}))

vi.mock('../shared/dependencies.js', () => ({
  userService: mockUserService
}))

vi.mock('../configs/logger.js', () => ({
  default: {
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn()
  }
}))

import * as userActions from './user.actions.js'
import { throwError, ERROR_CODE } from '../configs/errors.js'

const VALID_UUID = '0195a3b0-1234-7000-8000-123456789abc'

describe('User Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('getAllUsersAction returns ok response with users', async () => {
    const users = [{ id: VALID_UUID, email: 'a@b.com', role: 'USER', name: 'A', nickname: 'a', picture: '', enabled: true }]
    mockUserService.getAllUsers.mockResolvedValue(users)

    const res = await userActions.getAllUsersAction()

    expect(res).toEqual({ ok: true, data: users })
  })

  it('getUserByIdAction validates UUID and returns user', async () => {
    const user = { id: VALID_UUID, email: 'a@b.com', role: 'USER', name: 'A', nickname: 'a', picture: '', enabled: true }
    mockUserService.getUserById.mockResolvedValue(user)

    const res = await userActions.getUserByIdAction(VALID_UUID)

    expect(mockUserService.getUserById).toHaveBeenCalledWith(VALID_UUID)
    expect(res).toEqual({ ok: true, data: user })
  })

  it('getUserByIdAction returns VALIDATION_ERROR when UUID is invalid', async () => {
    const res = await userActions.getUserByIdAction('not-a-uuid')

    expect(mockUserService.getUserById).not.toHaveBeenCalled()
    expect(res).toEqual({
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'Invalid UUID format',
      details: [{ path: '', message: 'Invalid UUID format' }]
    })
  })

  it('createUserAction trims input and calls registerUser', async () => {
    const created = { id: VALID_UUID, email: 'test@example.com', role: 'USER', name: 'Falta completar', nickname: 'test', picture: '', enabled: true }
    mockUserService.registerUser.mockResolvedValue(created)

    const res = await userActions.createUserAction({
      email: '  test@example.com  ',
      password: '  secret123  '
    })

    expect(mockUserService.registerUser).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'secret123'
    })
    expect(res).toEqual({ ok: true, data: created })
  })

  it('createUserAction rejects invalid email format via Zod', async () => {
    const res = await userActions.createUserAction({
      email: 'invalid-email',
      password: 'secret'
    })

    expect(mockUserService.registerUser).not.toHaveBeenCalled()
    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.code).toBe('VALIDATION_ERROR')
      expect(res.message).toBe('email: Invalid email format')
    }
  })

  it('updateUserProfileAction validates id and payload', async () => {
    const updated = { id: VALID_UUID, email: 'a@b.com', role: 'USER', name: 'New', nickname: 'nick', picture: '', enabled: true }
    mockUserService.updateProfile.mockResolvedValue(updated)

    const res = await userActions.updateUserProfileAction(VALID_UUID, {
      email: ' a@b.com ',
      name: ' New ',
      nickname: ' nick ',
      picture: ''
    })

    expect(mockUserService.updateProfile).toHaveBeenCalledWith(VALID_UUID, {
      email: 'a@b.com',
      name: 'New',
      nickname: 'nick',
      picture: ''
    })
    expect(res).toEqual({ ok: true, data: updated })
  })

  it('changePasswordAction forwards validated data', async () => {
    const updated = { id: VALID_UUID, email: 'a@b.com', role: 'USER', name: 'A', nickname: 'a', picture: '', enabled: true }
    mockUserService.changePassword.mockResolvedValue(updated)

    const res = await userActions.changePasswordAction({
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

  it('upgradeUserAction validates role and boolean enabled', async () => {
    const upgraded = { id: VALID_UUID, email: 'a@b.com', role: 'ADMIN', name: 'A', nickname: 'a', picture: '', enabled: true }
    mockUserService.upgradeUser.mockResolvedValue(upgraded)

    const res = await userActions.upgradeUserAction(VALID_UUID, {
      role: ' ADMIN ',
      enabled: true
    })

    expect(mockUserService.upgradeUser).toHaveBeenCalledWith(VALID_UUID, {
      role: 'ADMIN',
      enabled: true
    })
    expect(res).toEqual({ ok: true, data: upgraded })
  })

  it('deleteUserAction wraps service errors via withErrorHandler', async () => {
    mockUserService.deleteUser.mockImplementation(async () => {
      throwError(ERROR_CODE.NOT_FOUND, 'User not found')
    })

    const res = await userActions.deleteUserAction(VALID_UUID)

    expect(res).toEqual({
      ok: false,
      code: 'NOT_FOUND',
      message: 'User not found'
    })
  })
})
` 

export const logActionTest = `import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockLoggerServiceDb = vi.hoisted(() => ({
  getAll: vi.fn(),
  getById: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  deleteAll: vi.fn()
}))

vi.mock('../configs/logger/LoggerServiceDb.js', () => ({
  loggerServiceDb: mockLoggerServiceDb
}))

vi.mock('../configs/logger.js', () => ({
  default: {
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn()
  }
}))

import * as logActions from './log.actions.js'
import { throwError, ERROR_CODE } from '../configs/errors.js'

const VALID_UUID = '0195a3b0-1234-7000-8000-123456789abc'

describe('Log Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('getAllLogsAction applies default query options and returns paginated logs', async () => {
    const paginated = {
      info: { total: 0, page: 1, limit: 5, totalPages: 0 },
      data: []
    }
    mockLoggerServiceDb.getAll.mockResolvedValue(paginated)

    const res = await logActions.getAllLogsAction()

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

  it('getAllLogsAction normalizes lowercase order and trims search', async () => {
    const paginated = {
      info: { total: 1, page: 2, limit: 10, totalPages: 1 },
      data: []
    }
    mockLoggerServiceDb.getAll.mockResolvedValue(paginated)

    const res = await logActions.getAllLogsAction({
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

  it('getAllLogsAction rejects disallowed searchField via Zod', async () => {
    const res = await logActions.getAllLogsAction({
      searchField: 'status' as 'message',
      search: '500'
    })

    expect(mockLoggerServiceDb.getAll).not.toHaveBeenCalled()
    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.code).toBe('VALIDATION_ERROR')
      expect(res.details).toBeDefined()
    }
  })

  it('getLogByIdAction validates UUID and returns log', async () => {
    const log = { id: VALID_UUID, levelName: 'ERROR', levelCode: 50, message: 'Boom', pid: 1, time: 1000, hostname: 'host', keep: false }
    mockLoggerServiceDb.getById.mockResolvedValue(log)

    const res = await logActions.getLogByIdAction(VALID_UUID)

    expect(mockLoggerServiceDb.getById).toHaveBeenCalledWith(VALID_UUID)
    expect(res).toEqual({ ok: true, data: log })
  })

  it('updateLogAction validates keep boolean and returns updated log with message', async () => {
    const updatedLog = { id: VALID_UUID, levelName: 'ERROR', levelCode: 50, message: 'Boom', pid: 1, time: 1000, hostname: 'host', keep: true }
    mockLoggerServiceDb.update.mockResolvedValue({
      message: 'Log actualizado correctamente',
      data: updatedLog
    })

    const res = await logActions.updateLogAction(VALID_UUID, { keep: true })

    expect(mockLoggerServiceDb.update).toHaveBeenCalledWith(VALID_UUID, { keep: true })
    expect(res).toEqual({
      ok: true,
      data: updatedLog,
      message: 'Log actualizado correctamente'
    })
  })

  it('updateLogAction rejects non-boolean keep via Zod', async () => {
    const res = await logActions.updateLogAction(VALID_UUID, { keep: 'yes' as unknown as boolean })

    expect(mockLoggerServiceDb.update).not.toHaveBeenCalled()
    expect(res.ok).toBe(false)
    if (!res.ok) {
      expect(res.code).toBe('VALIDATION_ERROR')
      expect(res.details).toBeDefined()
    }
  })

  it('deleteLogAction handles NOT_FOUND from service', async () => {
    mockLoggerServiceDb.delete.mockImplementation(async () => {
      throwError(ERROR_CODE.NOT_FOUND, \`Log con ID \${VALID_UUID} no encontrado\`)
    })

    const res = await logActions.deleteLogAction(VALID_UUID)

    expect(res).toEqual({
      ok: false,
      code: 'NOT_FOUND',
      message: \`Log con ID \${VALID_UUID} no encontrado\`
    })
  })

  it('deleteAllLogsAction calls deleteAll and returns confirmation', async () => {
    mockLoggerServiceDb.deleteAll.mockResolvedValue('Logs eliminados correctamente')

    const res = await logActions.deleteAllLogsAction()

    expect(res).toEqual({
      ok: true,
      data: 'Logs eliminados correctamente'
    })
  })
})
`