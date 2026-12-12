import { describe, it, expect, vi, beforeEach } from 'vitest'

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
      throwError(ERROR_CODE.NOT_FOUND, `Log with ID ${VALID_UUID} not found`)
    })

    const res = await ipc.invoke(LOG_CHANNELS.DELETE, { id: VALID_UUID })

    expect(res).toEqual({
      ok: false,
      code: 'NOT_FOUND',
      message: `Log with ID ${VALID_UUID} not found`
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
