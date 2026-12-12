import { throwError, processError, ERROR_CODE } from '../errors'
import { Op } from 'sequelize'
import { LogLevel, Log } from '../../models/log.model'
import {
  type ILogger,
  type LoggerUpdate,
  type ILoggerService,
  type IPagesOptions,
  type IActionResponse,
  type IPaginatedResponse,
  type LoggerCreate
} from './Logger.interfaces'

export { LogLevel }

export class LoggerServiceDb implements ILoggerService<ILogger, LoggerUpdate> {
  protected readonly Model: typeof Log

  constructor() {
    this.Model = Log
  }

  private readonly parserFn = (log: InstanceType<typeof Log>): ILogger => {
    const rawContexts = log.contexts
    const contexts = Array.isArray(rawContexts)
      ? rawContexts
      : typeof rawContexts === 'string'
        ? (JSON.parse(rawContexts) as string[])
        : []

    return {
      id: log.id,
      levelName: log.levelName,
      levelCode: log.levelCode,
      message: log.message,
      type: log.type ?? null,
      status: log.status ?? null,
      stack: log.stack ?? null,
      contexts,
      pid: log.pid,
      time: Number(log.time ?? 0),
      hostname: log.hostname || '',
      keep: Boolean(log.keep),
      createdAt: log.createdAt ? log.createdAt.toISOString() : undefined,
      updatedAt: log.updatedAt ? log.updatedAt.toISOString() : undefined
    }
  }

  async getAll(options: IPagesOptions<ILogger> = {}): Promise<IPaginatedResponse> {
    try {
      const {
        searchField = '',
        search = null,
        sortBy = 'id',
        order = 'DESC',
        page = 1,
        limit = 10
      } = options

      const offset = (page - 1) * limit

      // SQLite utiliza Op.like (case-insensitive para ASCII) en lugar de Op.iLike (Postgres)
      const whereClause =
        search && searchField
          ? { [searchField]: { [Op.like]: `%${search}%` } }
          : {}

      const { rows: existingRecords, count: total } =
        await this.Model.findAndCountAll({
          limit,
          offset,
          where: whereClause,
          distinct: true,
          order: [[sortBy, order]]
        })

      return {
        info: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        },
        data: existingRecords.map((r: InstanceType<typeof Log>) => this.parserFn(r))
      }
    } catch (error) {
      return processError(error, 'Log getAll')
    }
  }

  async getById(id: string): Promise<ILogger> {
    try {
      const record = await this.Model.findByPk(id)

      if (!record) {
        throwError(ERROR_CODE.NOT_FOUND, `Log with ID ${id} not found`)
      }

      return this.parserFn(record!)
    } catch (error) {
      return processError(error, 'Log getById')
    }
  }

  async create(data: LoggerCreate): Promise<ILogger> {
    try {
      const record = await this.Model.create(data)
      return this.parserFn(record)
    } catch (error) {
      return processError(error, 'Log create')
    }
  }

  async update(id: string, data: LoggerUpdate): Promise<IActionResponse> {
    try {
      const record = await this.Model.findByPk(id)

      if (!record) {
        throwError(ERROR_CODE.NOT_FOUND, `Log with ID ${id} not found`)
      }

      const updatedRecord = await record.update(data)

      return {
        message: 'Log updated successfully',
        data: this.parserFn(updatedRecord)
      }
    } catch (error) {
      return processError(error, 'Log update')
    }
  }

  async delete(id: string): Promise<string> {
    try {
      const record = await this.Model.findByPk(id)

      if (!record) {
        throwError(ERROR_CODE.NOT_FOUND, `Log with ID ${id} not found`)
      }

      await record.destroy()

      return 'Log deleted successfully'
    } catch (error) {
      return processError(error, 'Log delete')
    }
  }

  async deleteAll(): Promise<string> {
    try {
      await this.Model.destroy({
        where: {
          keep: false
        }
      })

      return 'Logs deleted successfully'
    } catch (error) {
      return processError(error, 'Log deleteAll')
    }
  }
}

export const loggerServiceDb = new LoggerServiceDb()
