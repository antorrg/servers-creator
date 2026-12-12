import type { IpcMainAdapter } from '../ipc.types'
import type { IpcResponse } from '../../shared/utils/responder'

type RegisteredHandler = (event: unknown, ...args: unknown[]) => Promise<unknown> | unknown

export interface MockIpcMain extends IpcMainAdapter {
  readonly channels: string[]
  invoke<T = unknown>(channel: string, payload?: unknown): Promise<IpcResponse<T>>
  clear(): void
}

/**
 * Simulador liviano en memoria de `ipcMain` / `ipcRenderer.invoke`
 * para ejecutar tests unitarios y E2E en Vitest sin necesitar el binario de Electron.
 */
export function createMockIpcMain(): MockIpcMain {
  const handlers = new Map<string, RegisteredHandler>()

  return {
    get channels() {
      return [...handlers.keys()]
    },
    handle(channel, listener) {
      if (handlers.has(channel)) {
        throw new Error(`Attempted to register a second handler for '${channel}'`)
      }
      handlers.set(channel, listener)
    },
    removeHandler(channel) {
      handlers.delete(channel)
    },
    async invoke<T = unknown>(channel: string, payload?: unknown): Promise<IpcResponse<T>> {
      const handler = handlers.get(channel)
      if (!handler) {
        throw new Error(`No handler registered for IPC channel '${channel}'`)
      }
      const fakeEvent = { sender: { id: 1 } }
      return (await handler(fakeEvent, payload)) as IpcResponse<T>
    },
    clear() {
      handlers.clear()
    }
  }
}
