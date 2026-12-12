import { wrapIpcHandler } from '../configs/errors'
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
