import type { ProjectConfig } from "../../types.js"
import { generalBaseAuth } from "../auth/general-base.auth.js"
import { ormDependencies } from "../baseApp/baseSnippets/ormDependencies.js"
import { getFramDependencies } from "../baseApp/baseSnippets/getFrameworkDependencies.js"
import { frameworkInjector } from "./frameworkInjector.js"
import { authEnvironment } from "./express/files/index.js"
import * as dep from './baseServerFiles/index.js'

export const nextBaseServer = (options:ProjectConfig)=>{
      const { deps, databases } = ormDependencies(options)
      const server = frameworkInjector(options)
        const serverFiles = [
            {
    //package.json
    path: `/package.json`,
    file: `{
"name": "${options.jsonProjectName}",
"version": "0.1.0",
"private": true,
"scripts": {
  "lint": "eslint",
  "test:unit": "cross-env APP_ENV=unit vitest run",
  "test:e2e": "cross-env APP_ENV=e2e vitest run"
},
"dependencies": {
${deps.deps}
  "bcrypt": "^6.0.0",
  "cross-env": "^10.1.0",
  "next": "16.5.1",
  "pino": "^10.4.0",
  "uuid": "^14.0.2",
  "pino-pretty": "^13.2.0",
  "zod": "^4.6.7"
},
"devDependencies": {
  "@types/bcrypt": "^6.0.0",
  "@types/node": "^20",
  "@types/react": "^19",
  "@types/react-dom": "^19",${(options.selectedOrm === 'prisma' || options.selectedOrm === 'drizzle') ? '\n  "dotenv": "^17.4.2",' : ''}
  "eslint": "^10",
${deps.devDeps}
  "eslint-config-next": "16.5.1",
  "tsx": "^4.23.15",
  "typescript": "^5",
  "vitest": "^5.1.2"
},
"keywords": [],
"type": "module",
"author": "",
"license": "ISC",
"description": "Only for tests do not include in main project"
}`
    },
    {
      //tsconfig.json
        path:`/tsconfig.json`,
        file:`{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
   },
   "include": [
     "next-env.d.ts",
     "**/*.ts",
     "**/*.tsx",
     ".next/types/**/*.ts",
     ".next/dev/types/**/*.ts",
     "**/*.mts"
   ],
  "exclude": ["node_modules"]
  }
   `},
    {
      //eslint
    path: `/eslint.config.mjs`,
    file: `import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "**/generated/**",
    "drizzle/**",
  ]),
]);

export default eslintConfig;`},
    {
        path:`/.gitignore`,
        file:dep.gitignore
    },
    {
        path:`/.env.example`,
        file:`USER_IMG="https://www.gravatar.com/avatar/?d=mp"
LOG_ERRORS="true"
${databases.environmentLine}
    `,
    },
    {
        path:`/.env.local`,
        file:`USER_IMG="https://www.gravatar.com/avatar/?d=mp"
LOG_ERRORS="true"
${databases.environmentLine}
    `,
    },
    {
        path:`/.env.test`,
        file:`USER_IMG="https://www.gravatar.com/avatar/?d=mp"
${options.selectedOrm !== 'none'?'# Warning! Tests can only be run against a "*_test" database. example: xxx_test': ''}
${databases.environmentTestLine}
    `,
    },
    {
      path: `/vitest.config.ts`,
      file: `import { existsSync } from 'node:fs'
import { loadEnvFile } from 'node:process'
import { defineConfig } from 'vitest/config'

if (existsSync('.env.test')) {
  loadEnvFile('.env.test')
}
    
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
      file: `const DEFAULT_USER_IMG = 'https://www.gravatar.com/avatar/?d=mp'

const getRequiredEnv = (key: string): string => {
  const value = process.env[key]
    if (!value) {
      throw new Error(\`❌ ERROR: La variable de entorno \${key} es obligatoria y no está definida.\`)
    }
  return value
}

const getStringEnv = (key: string, defaultValue: string = ''): string => {
  return process.env[key] || defaultValue
}

const envConfig = {
  // Next.js inyecta NODE_ENV automáticamente ('development' | 'production' | 'test')
  get Status() {
    return process.env.NODE_ENV || 'development'
  },
  // Entorno personalizado para distinguir suites (unit / e2e) con fallback a development
  get AppEnv(): string {
    return getStringEnv('APP_ENV', 'development')
  },
  // Imagen de perfil por defecto (silueta libre como fallback en dev/test)
  get UserImg(): string {
    return getStringEnv('USER_IMG', DEFAULT_USER_IMG)
  },
  // Se valida al leerla para que falle en runtime si falta sin romper builds ni unit tests sin DB
  get DatabaseUrl(): string {
    return dbGuard(getRequiredEnv('DATABASE_URL'))
  }
} as const

export default envConfig

    
${options.selectedOrm !== 'none'?`
function dbGuard(url:string){
  const name = url.split('?')[0].split('/').slice(-1).join()
  if(process.env.NODE_ENV==='test' && !name.endsWith('_test')){
    throw new Error('Tests can only be run against a "*_test" database')
  }
  return url
}`: ''}
      `
    },
 
    //...server
        ]
        server.map( s => serverFiles.push(s))

    const EnvDbTest = {
       path: `/${options.sourceFolderName}/configs/envConfig.test.ts`,
     file: `import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import envConfig from './envConfig.js'

describe('envConfig', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('reads NODE_ENV as test during Vitest runs', () => {
    expect(envConfig.Status).toBe('test')
  })

  it('uses APP_ENV when defined and falls back to development', () => {
    delete process.env.APP_ENV
    expect(envConfig.AppEnv).toBe('development')

    process.env.APP_ENV = 'unit'
    expect(envConfig.AppEnv).toBe('unit')
  })

  it('returns fallback silhouette URL when USER_IMG is missing or empty', () => {
    delete process.env.USER_IMG
    expect(envConfig.UserImg).toBe('https://www.gravatar.com/avatar/?d=mp')

    process.env.USER_IMG = ''
    expect(envConfig.UserImg).toBe('https://www.gravatar.com/avatar/?d=mp')
  })

  it('returns USER_IMG when defined in environment', () => {
    process.env.USER_IMG = 'https://cdn.example.com/avatar.png'
    expect(envConfig.UserImg).toBe('https://cdn.example.com/avatar.png')
  })

  it('returns DATABASE_URL when defined and throws when missing', () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/db_test'
    expect(envConfig.DatabaseUrl).toBe('postgresql://user:pass@localhost:5432/db_test')

    delete process.env.DATABASE_URL
    expect(() => envConfig.DatabaseUrl).toThrow('DATABASE_URL')
  })

  it('throws when DATABASE_URL does not end with _test during test runs', () => {
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/test_db'
    expect(() => envConfig.DatabaseUrl).toThrow('Tests can only be run against a "*_test" database')
  })
})
     `
    }
    const envTest = {
      path: `/${options.sourceFolderName}/configs/envConfig.test.ts`,
      file:`import { describe, it, expect } from 'vitest'
    import envConfig from './envConfig.js'
    
    
    describe('EnvDb test', () => { 
    
      describe('Environment variables', () => {
        it('should return the correct environment status and database variable', () => { 
          const formatEnvInfo = \`App running in: \${envConfig.Status}\`+
          \`User url image: \${envConfig.UserImg}\`
          expect(formatEnvInfo).toBe(
            'App running in: test'+
            'User url image: image.png'
          )
        })
      })
    })`}
    options.selectedOrm ==='none'
      ? serverFiles.push(envTest)
      : serverFiles.push(EnvDbTest)
    if(options.selectedAuth.endsWith('-session')){
          const serverAuth = generalBaseAuth(options)
          serverFiles.push(...serverAuth)}
        
        return serverFiles
    }
    
    
