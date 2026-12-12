import { describe, it, expect, vi, beforeEach } from 'vitest'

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
