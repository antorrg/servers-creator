import type { ProjectConfig } from "../../types.js"
import { ormDependencies } from "../baseApp/baseSnippets/ormDependencies.js"
import { frameworkInjector } from "./frameworkInjector.js"
import * as dep from './baseServerFiles/index.js'

export const electronBaseServer = (options:ProjectConfig)=>{
      const { deps } = ormDependencies(options)
      const server = frameworkInjector(options)
      const ormLabel = options.selectedOrm
      const dbLabel = options.selectedDb
        const serverFiles = [
            {
    //package.json
    path: `/package.json`,
    file: `{
  "name": "${options.jsonProjectName}",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "description": "Standalone Electron backend sandbox (${dbLabel} + ${ormLabel} + IPC + Zod) for local testing and linting before integrating into an Electron main process",
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:unit": "cross-env APP_ENV=unit vitest run",
    "test:e2e": "cross-env APP_ENV=e2e vitest run"
  },
  "dependencies": {
    "bcrypt": "^6.0.0",
    ${deps.deps}
    "cross-env": "^10.1.0",
    "pino": "^10.4.0",
    "pino-pretty": "^13.2.0",
    "uuid": "^14.0.2",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.1",
    "@types/bcrypt": "^6.0.0",
    "@types/node": "^22.0.0",
    ${deps.devDeps}
    "eslint": "^10.9.1",
    "globals": "^17.11.0",
    "tsx": "^4.23.15",
    "typescript": "^5.8.3",
    "typescript-eslint": "^8.68.0",
    "vitest": "^5.1.2"
  },
  "license": "ISC"
}
`
    },
    {
      //tsconfig.json
        path:`/tsconfig.json`,
        file:`{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "types": ["node"],
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "strictPropertyInitialization": true
  },
  "include": [
    "${options.sourceFolderName}/**/*.ts",
    "vitest.config.ts"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "data",
    "logs"
  ]
}
   `},
    {
      //eslint
    path: `/eslint.config.mjs`,
    file: `import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import tseslint from 'typescript-eslint'
import globals from 'globals'

export default defineConfig([
  globalIgnores(['dist', 'build', 'coverage', 'node_modules', 'data', 'logs', '**/generated/**']),
  {
    name: 'electron-backend:src',
    files: ['${options.sourceFolderName}/**/*.ts'],
    ignores: ['**/*.test.ts', '**/*.help.ts'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node
      }
    },
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended
    ],
    rules: {
      semi: ['error', 'never'],
      quotes: ['error', 'single', { avoidEscape: true }],
      'comma-dangle': ['error', 'never'],
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      indent: ['error', 2, { SwitchCase: 1 }],
      'object-curly-spacing': ['error', 'always'],
      'array-bracket-spacing': ['error', 'never'],
      'arrow-spacing': ['error', { before: true, after: true }]
    }
  },
  {
    name: 'electron-backend:tests',
    files: ['**/*.test.ts', '**/*.help.ts'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.vitest
      }
    },
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended
    ],
    rules: {
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'off',
      'no-console': 'off'
    }
  }
])`},
    {
        path:`/.gitignore`,
        file:dep.gitignore
    },
    {
      path: `/vitest.config.ts`,
      file: `import { defineConfig } from 'vitest/config'
 
export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    fileParallelism: false
  }
})`
    },
    {
      path: `/${options.sourceFolderName}/configs/envConfig.ts`,
      file: `import path from 'node:path'
import { createRequire } from 'node:module'

const isTest = process.env.NODE_ENV === 'test'
const isDev = process.env.NODE_ENV === 'development'

const Status = isDev ? 'development' : isTest ? 'test' : 'production'

function getUserDataPath(): string {
  try {
    const req = createRequire(import.meta.url)
    const electron = req('electron') as { app?: { getPath?: (name: string) => string } }
    if (electron?.app?.getPath) return electron.app.getPath('userData')
  } catch {
    // Ejecutando fuera de Electron (p. ej. Vitest)
  }
  return path.resolve(process.cwd(), 'data')
}

const dataDir = isDev || isTest
  ? path.resolve(process.cwd(), 'data')
  : getUserDataPath()

const databaseName = isDev ? 'database.dev.sqlite' : 'database.sqlite'

const envConfig = {
  Status,
  UserImg: '/images/default-user.svg',
  DatabasePath: isTest ? ':memory:' : path.join(dataDir, databaseName),
  LogsDir: path.join(dataDir, 'logs'),
  BackupsDir: path.join(dataDir, 'backups')
} as const

export default envConfig
      `
    },
{
  path: `/${options.sourceFolderName}/configs/envConfig.test.ts`,
  file: `import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

describe('envConfig (Electron + SQLite)', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env = { ...originalEnv }
    vi.resetModules()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('uses :memory: SQLite and <cwd>/data in test mode', async () => {
    const { default: envConfig } = await import('./envConfig')

    expect(envConfig.Status).toBe('test')
    expect(envConfig.DatabasePath).toBe(':memory:')
    expect(envConfig.LogsDir).toBe(path.join(process.cwd(), 'data', 'logs'))
    expect(envConfig.BackupsDir).toBe(path.join(process.cwd(), 'data', 'backups'))
  })

  it('uses <cwd>/data/database.dev.sqlite in development mode', async () => {
    process.env.NODE_ENV = 'development'
    const { default: envConfig } = await import('./envConfig')

    expect(envConfig.Status).toBe('development')
    expect(envConfig.DatabasePath).toBe(path.join(process.cwd(), 'data', 'database.dev.sqlite'))
  })

  it('uses database.sqlite in production mode', async () => {
    process.env.NODE_ENV = 'production'
    const { default: envConfig } = await import('./envConfig')

    expect(envConfig.Status).toBe('production')
    expect(path.basename(envConfig.DatabasePath)).toBe('database.sqlite')
  })

  it('points UserImg to an existing local asset inside public/', async () => {
    const { default: envConfig } = await import('./envConfig')

    expect(envConfig.UserImg).toBe('/images/default-user.svg')
    const assetPath = path.join(process.cwd(), 'public', envConfig.UserImg)
    expect(fs.existsSync(assetPath)).toBe(true)
  })
})
`
}
        ]
        server.map( s => serverFiles.push(s))

        return serverFiles
    }
    
    
