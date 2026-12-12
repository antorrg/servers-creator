import { createRequire } from 'node:module'
import { startUp, closeDatabase } from './configs/database'
import { registerUserIpc, unregisterUserIpc } from './ipc/user.ipc'
import { registerLogIpc, unregisterLogIpc } from './ipc/log.ipc'
import { ALL_IPC_CHANNELS, USER_CHANNELS, LOG_CHANNELS } from './ipc/channels'
import type { IpcMainAdapter } from './ipc/ipc.types'

export { ALL_IPC_CHANNELS, USER_CHANNELS, LOG_CHANNELS }
export type { IpcMainAdapter }

const ipcRegistrars = [registerUserIpc, registerLogIpc]
const ipcUnregistrars = [unregisterUserIpc, unregisterLogIpc]

function resolveDefaultIpcMain(): IpcMainAdapter {
  try {
    const req = createRequire(import.meta.url)
    const electron = req('electron') as { ipcMain?: IpcMainAdapter }
    if (electron?.ipcMain) {
      return electron.ipcMain
    }
  } catch {
    // Ejecutando fuera de Electron
  }
  throw new Error(
    'Electron ipcMain is not available. Pass an IpcMainAdapter (e.g. Electron ipcMain or createMockIpcMain()) explicitly.'
  )
}

/**
 * Registra todos los canales IPC del backend en el proceso `main` de Electron.
 */
export function registerAllIpc(ipcMain?: IpcMainAdapter): void {
  const target = ipcMain ?? resolveDefaultIpcMain()
  for (const register of ipcRegistrars) {
    register(target)
  }
}

/**
 * Remueve todos los handlers IPC registrados (útil en tests o al recargar módulos).
 */
export function unregisterAllIpc(ipcMain?: IpcMainAdapter): void {
  const target = ipcMain ?? resolveDefaultIpcMain()
  for (const unregister of ipcUnregistrars) {
    unregister(target)
  }
}

export interface BootstrapElectronOptions {
  /** Instancia `ipcMain` de Electron (o un mock en tests). */
  ipcMain?: IpcMainAdapter
  /** Sincroniza tablas SQLite al iniciar (por defecto `true`). */
  syncDb?: boolean
  /** Recrea tablas en dev/test (ignorado en producción). */
  rewrite?: boolean
}

/**
 * Punto de entrada único para inicializar el backend desde `electron/main.ts`.
 */
export async function bootstrapElectronServer(
  options: BootstrapElectronOptions = {}
): Promise<void> {
  const { ipcMain, syncDb = true, rewrite = false } = options

  await startUp(syncDb, rewrite)
  registerAllIpc(ipcMain)
}

/**
 * Cierra la conexión SQLite y desregistra canales IPC (llamar desde `before-quit`).
 */
export async function shutdownElectronServer(ipcMain?: IpcMainAdapter): Promise<void> {
  if (ipcMain) {
    unregisterAllIpc(ipcMain)
  }
  await closeDatabase()
}
