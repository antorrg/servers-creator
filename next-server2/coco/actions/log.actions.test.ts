import { describe, it, expect, vi, beforeEach } from 'vitest'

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
      throwError(ERROR_CODE.NOT_FOUND, `Log con ID ${VALID_UUID} no encontrado`)
    })

    const res = await logActions.deleteLogAction(VALID_UUID)

    expect(res).toEqual({
      ok: false,
      code: 'NOT_FOUND',
      message: `Log con ID ${VALID_UUID} no encontrado`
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
