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
