'use server'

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
