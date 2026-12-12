# Electron Backend Module — `api` (SQLite + Sequelize + IPC)

> **Important: Read this before copying files**
>
> This generated directory is **not** a full Electron desktop app. It is a **temporary sandbox workspace** set up **solely to let you run tests, typechecking, and ESLint** on the backend module before integrating it into your Electron `main` process.

---

## 1. What to Move to Your Electron Project (and What NOT to Move)

### ✅ Move / Copy into your Electron project

1. **Backend module folder:**
   - **`api/`** — Place it inside your Electron main-process folder (e.g. `electron/api/` or `src/main/api/`).
2. **Default local avatar asset:**
   - **`public/images/default-user.svg`** — Copy into your renderer `public/images/` folder so default user avatars work 100% offline.
3. **Optional test config:**
   - `vitest.config.ts` (if you want to run the backend test suite inside your Electron repo).

> **No `.env` files required:** Electron configuration (`DatabasePath`, `LogsDir`, `BackupsDir`, `UserImg`) is resolved directly through typed constants in `api/configs/envConfig.ts` + `app.getPath('userData')`.

### ❌ Do NOT copy into your Electron project (Sandbox-only files)

- `package.json`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore` — sandbox-only validation configs.

---

## 2. Dependencies to Install in Your Electron Project

### Runtime Dependencies

```bash
pnpm add bcrypt pino pino-pretty sequelize sqlite3 uuid zod
# or
npm install bcrypt pino pino-pretty sequelize sqlite3 uuid zod
```

> **Native module note for Electron:** `bcrypt` and `sqlite3` are native Node addons. When packaging your Electron app, rebuild them against your Electron version (e.g. `@electron/rebuild` or `electron-builder install-app-deps`).

### Development & Testing Dependencies (optional)

```bash
pnpm add -D @types/bcrypt cross-env vitest tsx
```

---

## 3. Single Entrypoint Integration in `electron/main.ts`

Import only **`api/index.server`** from your Electron main process:

```ts
import { app, ipcMain } from 'electron'
import {
  bootstrapElectronServer,
  shutdownElectronServer
} from './api/index.server'

app.whenReady().then(async () => {
  await bootstrapElectronServer({
    ipcMain,
    syncDb: true
  })

  // createWindow()...
})

app.on('before-quit', async () => {
  await shutdownElectronServer(ipcMain)
})
```

### Exposing Whitelisted Channels in `electron/preload.ts`

`ALL_IPC_CHANNELS` (`USER_CHANNELS` + `LOG_CHANNELS`) is exported from `api/ipc/channels` (and re-exported by `api/index.server`) so your `preload.ts` only permits known channels:

```ts
import { contextBridge, ipcRenderer } from 'electron'
import { ALL_IPC_CHANNELS, type IpcChannel } from './api/ipc/channels'

const allowed = new Set<string>(ALL_IPC_CHANNELS)

contextBridge.exposeInMainWorld('api', {
  invoke: (channel: IpcChannel, payload?: unknown) => {
    if (!allowed.has(channel)) {
      throw new Error(`Blocked IPC channel: ${channel}`)
    }
    return ipcRenderer.invoke(channel, payload)
  }
})
```

---

## 4. Environment & SQLite Path Strategy (`api/configs/envConfig.ts`)

| `NODE_ENV` | `DataDir` | `DatabasePath` |
| :--- | :--- | :--- |
| `test` | `<cwd>/data` | `:memory:` |
| `development` | `<cwd>/data` | `<cwd>/data/database.dev.sqlite` |
| `production` | `app.getPath('userData')` | `<userData>/database.sqlite` |

---

## 5. Available IPC Channels & Payloads

| Channel | Payload | Returns (`IpcResponse<T>`) |
| :--- | :--- | :--- |
| `user:getAll` | *(none)* | `{ ok: true, data: IUser[] }` |
| `user:getById` | `{ userId: string }` | `{ ok: true, data: IUser \| null }` |
| `user:create` | `{ email, password }` | `{ ok: true, data: IUser }` |
| `user:updateProfile` | `{ userId, data: { email, name, nickname, picture } }` | `{ ok: true, data: IUser }` |
| `user:changePassword` | `{ id, password, newPassword }` | `{ ok: true, data: IUser }` |
| `user:upgrade` | `{ userId, data: { role, enabled } }` | `{ ok: true, data: IUser }` |
| `user:delete` | `{ userId: string }` | `{ ok: true, data: string }` |
| `logs:getAll` | `LogQueryInput?` | `{ ok: true, data: IPaginatedResponse }` |
| `logs:getById` | `{ id: string }` | `{ ok: true, data: ILogger }` |
| `logs:update` | `{ id: string, data: { keep: boolean } }` | `{ ok: true, data: ILogger, message }` |
| `logs:delete` | `{ id: string }` | `{ ok: true, data: string }` |
| `logs:deleteAll` | *(none)* | `{ ok: true, data: string }` |

All errors are normalized by `wrapIpcHandler` into `{ ok: false, code, message, details? }` so structured-clone IPC never loses error codes or leaks raw stack traces.

---

## 6. Verifying This Sandbox Locally

No Electron binary download is needed to test the backend logic and SQLite persistence in this sandbox:

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
```
