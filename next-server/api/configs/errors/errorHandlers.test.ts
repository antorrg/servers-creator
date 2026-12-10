import { describe, it, expect, vi, beforeEach } from 'vitest'
import { responder } from '../../shared/utils/responder.js'
import * as eh from './errorHandlers.js'
import logger from '../logger.js'
const AppError = eh.AppError

// Mock logger to avoid polluting test output
vi.mock('../logger.js', () => ({
  default: {
    error: vi.fn(),
    info: vi.fn(),
    warn: vi.fn()
  }
}))

describe('Error Handlers', () => {

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('AppError instances', () => {
    it('Creates an instance with code and message', () => {
      const error = new AppError('RESOURCE_NOT_FOUND')
      expect(error.code).toBe('RESOURCE_NOT_FOUND')
      expect(error.message).toBe('RESOURCE_NOT_FOUND')
      expect(error.contexts).toEqual([])
    })

    it('Respects custom message and details', () => {
      const error = new AppError('RESOURCE_NOT_FOUND', { message: 'Custom message', details: { id: 123 } })
      expect(error.message).toBe('Custom message')
      expect(error.details).toEqual({ id: 123 })
    })

    it('Respects contextual data', () => {
      const error = new AppError('RESOURCE_NOT_FOUND', { contexts: ['UserService'] })
      expect(error.contexts).toEqual(['UserService'])
    })
  })

  describe('throwError', () => {
    it('throws an AppError', () => {
      expect(() => eh.throwError('UNKNOWN_ERROR')).toThrow(AppError)
      try {
        eh.throwError('RESOURCE_NOT_FOUND', { contexts: ['Repo'] })
      } catch (error: unknown) {
        if (!(error instanceof AppError)) throw error
        expect(error.code).toBe('RESOURCE_NOT_FOUND')
        expect(error.contexts).toEqual(['Repo'])
      }
    })

    it('supports passing message directly as second argument', () => {
      try {
        eh.throwError('INVALID_INPUT', 'Field email is invalid')
      } catch (error: unknown) {
        if (!(error instanceof AppError)) throw error
        expect(error.code).toBe('INVALID_INPUT')
        expect(error.message).toBe('Field email is invalid')
      }
    })
  })

  describe('processError', () => {
    it('should append context to an existing AppError', () => {
      const existingError = new AppError('RESOURCE_NOT_FOUND')
      try {
        eh.processError(existingError, 'UserService')
      } catch (err: unknown) {
        if (!(err instanceof AppError)) throw err
        expect(err.contexts).toEqual(['UserService'])
      }
    })

    it('should not append duplicate context if already ends with it', () => {
      const existingError = new AppError('RESOURCE_NOT_FOUND', { contexts: ['UserService'] })
      try {
        eh.processError(existingError, 'UserService')
      } catch (err: unknown) {
        if (!(err instanceof AppError)) throw err
        expect(err.contexts).toEqual(['UserService'])
      }
    })

    it('should convert an Error to AppError with UNEXPECTED_ERROR code and store in details', () => {
      const stdError = new Error('Database down')
      try {
        eh.processError(stdError, 'DatabaseLayer')
      } catch (err: unknown) {
        if (!(err instanceof AppError)) throw err
        expect(err).toBeInstanceOf(AppError)
        expect(err.code).toBe('UNEXPECTED_ERROR')
        expect(err.contexts).toEqual(['DatabaseLayer'])
        expect(err.details).toBe(stdError)
      }
    })

    it('should convert an unknown literal to AppError with UNKNOWN_THROWN_VALUE', () => {
      try {
        eh.processError('some weird string error', 'UnknownLayer')
      } catch (err: unknown) {
        if (!(err instanceof AppError)) throw err
        expect(err).toBeInstanceOf(AppError)
        expect(err.code).toBe('UNKNOWN_THROWN_VALUE')
        expect(err.contexts).toEqual(['UnknownLayer'])
        expect(err.details).toBe('some weird string error')
      }
    })
  })

 describe('Next.js Server Actions', () => {
    describe('withErrorHandler', () => {
      it('returns success result directly when function succeeds', async () => {
        const mockFn = async () => ({ id: '1', name: 'Test' })

        const result = await eh.withErrorHandler(mockFn, 'testAction')

        expect(result).toEqual({ id: '1', name: 'Test' })
        expect(logger.error).not.toHaveBeenCalled()
      })

      it('works cleanly with responder(true, data)', async () => {
        const mockFn = async () => responder(true, { id: '1', name: 'Test' }, 'Created')

        const result = await eh.withErrorHandler(mockFn, 'createUserAction')

        expect(result).toEqual({
          ok: true,
          data: { id: '1', name: 'Test' },
          message: 'Created'
        })
        expect(logger.error).not.toHaveBeenCalled()
      })

      it('handles AppError properly, appends context and uses logger.error', async () => {
        const error = new AppError('RESOURCE_NOT_FOUND')
        const result = await eh.withErrorHandler(async () => {
          throw error
        }, 'getUserAction')

        expect(logger.error).toHaveBeenCalledWith(error)
        expect(error.contexts).toEqual(['getUserAction'])
        expect(result).toEqual({
          ok: false,
          code: 'RESOURCE_NOT_FOUND',
          message: 'RESOURCE_NOT_FOUND'
        })
      })

      it('normalizes standard errors to UNEXPECTED_ERROR AppError and logs them', async () => {
        const standardError = new Error('Syntax error during parsing')
        const result = await eh.withErrorHandler(async () => {
          throw standardError
        }, 'parseAction')

        expect(logger.error).toHaveBeenCalledTimes(1)
        const loggedError = (logger.error as ReturnType<typeof vi.fn>).mock.calls[0][0] as eh.AppError
        expect(loggedError).toBeInstanceOf(AppError)
        expect(loggedError.code).toBe('UNEXPECTED_ERROR')
        expect(loggedError.cause).toBe(standardError)
        expect(loggedError.contexts).toEqual(['parseAction'])
        // el Error original queda en `cause` para logs, nunca en la respuesta al cliente
        expect(result).toEqual({
          ok: false,
          code: 'UNEXPECTED_ERROR',
          message: 'Syntax error during parsing'
        })
      })

      it('strips raw Error instances from details when coming from processError', async () => {
        const dbError = new Error('Unique constraint failed')
        const result = await eh.withErrorHandler(async () => {
          try {
            throw dbError
          } catch (err) {
            eh.processError(err, 'UserRepository')
          }
        }, 'registerUserAction')

        expect(logger.error).toHaveBeenCalledTimes(1)
        const loggedError = (logger.error as ReturnType<typeof vi.fn>).mock.calls[0][0] as eh.AppError
        expect(loggedError.contexts).toEqual(['UserRepository', 'registerUserAction'])
        expect(loggedError.cause).toBe(dbError)
        expect(result).toEqual({
          ok: false,
          code: 'UNEXPECTED_ERROR',
          message: 'Unique constraint failed'
        })
      })

      it('does not duplicate consecutive contexts', async () => {
        await eh.withErrorHandler(async () => {
          eh.throwError('INVALID_INPUT', {
            message: 'Bad input',
            contexts: ['updateProfileAction']
          })
        }, 'updateProfileAction')

        const loggedError = (logger.error as ReturnType<typeof vi.fn>).mock.calls[0][0] as eh.AppError
        expect(loggedError.contexts).toEqual(['updateProfileAction'])
      })

      it('normalizes string error code properly', async () => {
        const result = await eh.withErrorHandler(async () => {
          throw 'RESOURCE_NOT_FOUND'
        }, 'findAction')

        expect(result).toEqual({
          ok: false,
          code: 'RESOURCE_NOT_FOUND',
          message: 'RESOURCE_NOT_FOUND'
        })
      })

      it('normalizes object with code property without leaking the raw object', async () => {
        const result = await eh.withErrorHandler(async () => {
          throw { code: 'UNAUTHORIZED' }
        }, 'authAction')

        expect(result).toEqual({
          ok: false,
          code: 'UNAUTHORIZED',
          message: 'UNAUTHORIZED'
        })
      })

      it('exposes only the explicit details field when the source object provides one', async () => {
        const result = await eh.withErrorHandler(async () => {
          throw { code: 'UNAUTHORIZED', message: 'Token expired', details: { reason: 'expired' } }
        }, 'authAction')

        expect(result).toEqual({
          ok: false,
          code: 'UNAUTHORIZED',
          message: 'Token expired',
          details: { reason: 'expired' }
        })
      })

      it('rethrows Next.js NEXT_REDIRECT errors without logging', async () => {
        const redirectError = Object.assign(new Error('NEXT_REDIRECT'), {
          digest: 'NEXT_REDIRECT;replace;/dashboard;307;'
        })

        await expect(
          eh.withErrorHandler(async () => {
            throw redirectError
          }, 'loginAction')
        ).rejects.toBe(redirectError)
        expect(logger.error).not.toHaveBeenCalled()
      })

      it('rethrows Next.js NEXT_HTTP_ERROR_FALLBACK / NEXT_NOT_FOUND errors without logging', async () => {
        const notFoundError = Object.assign(new Error('NEXT_HTTP_ERROR_FALLBACK'), {
          digest: 'NEXT_HTTP_ERROR_FALLBACK;404'
        })

        await expect(
          eh.withErrorHandler(async () => {
            throw notFoundError
          }, 'getItemAction')
        ).rejects.toBe(notFoundError)
        expect(logger.error).not.toHaveBeenCalled()
      })

      it('skips logging when LOG_ERRORS is false', async () => {
        process.env.LOG_ERRORS = 'false'
        try {
          vi.resetModules()
          const freshEh = await import('./errorHandlers.js')
          const freshLogger = (await import('../logger.js')).default

          const result = await freshEh.withErrorHandler(async () => {
            freshEh.throwError('UNAUTHORIZED', 'No session')
          }, 'protectedAction')

          expect(freshLogger.error).not.toHaveBeenCalled()
          expect(result).toEqual({
            ok: false,
            code: 'UNAUTHORIZED',
            message: 'No session'
          })
        } finally {
          delete process.env.LOG_ERRORS
        }
      })
    })
  })

})
  
  