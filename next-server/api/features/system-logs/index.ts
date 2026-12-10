import { loggerServiceDb } from '../../configs/logger/LoggerServiceDb.js'
import { zodValidator } from '../../shared/utils/zodValidator.js'
import type {
  ILogger,
  IActionResponse,
  IPaginatedResponse
} from '../../configs/logger/Logger.interfaces.js'
import * as sch from './logSchema.js'

export async function getAllLogs(query?: sch.LogQueryInput): Promise<IPaginatedResponse> {
  return await loggerServiceDb.getAll(zodValidator(query, sch.logQuerySchema))
}

export async function getLogById(id: string): Promise<ILogger> {
  return await loggerServiceDb.getById(zodValidator(id, sch.logIdSchema))
}

export async function updateLog(
  id: string,
  data: sch.UpdateLogInput
): Promise<IActionResponse> {
  const validId = zodValidator(id, sch.logIdSchema)
  const validData = zodValidator(data, sch.updateLogSchema)
  return await loggerServiceDb.update(validId, validData)
}

export async function deleteLog(id: string): Promise<string> {
  return await loggerServiceDb.delete(zodValidator(id, sch.logIdSchema))
}

export async function deleteAllLogs(): Promise<string> {
  return await loggerServiceDb.deleteAll()
}