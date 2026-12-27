import type { ProjectConfig } from '../../../../types.js'

interface OrmReadmeConfig {
  label: string
  runtimeDeps: string[]
  devDeps: string[]
  rootFiles: string[]
  serverExternalPackages: string[]
  setupInstructions: (sourceFolderName: string) => string
}

const ORM_CONFIG: Record<ProjectConfig['selectedOrm'], OrmReadmeConfig> = {
  sequelize: {
    label: 'Sequelize v6 (PostgreSQL)',
    runtimeDeps: ['sequelize', 'pg', 'pg-hstore'],
    devDeps: ['@types/pg'],
    rootFiles: [],
    serverExternalPackages: ['sequelize', 'pg', 'pg-hstore'],
    setupInstructions: (src) => `### Database Setup (Sequelize)

Ensure PostgreSQL is running and create both your development database (configured in \`.env.local\`) and your test database ending in \`_test\` (configured in \`.env.test\`).

Models live inside \`${src}/models/\`. You can initialize tables via \`startUp(true, false)\` from \`${src}/configs/database.ts\` (passing \`true\` as the second argument runs \`sync({ force: true })\` and wipes existing data), or manage migrations with \`sequelize-cli\`.`
  },
  prisma: {
    label: 'Prisma v7 (PostgreSQL)',
    runtimeDeps: ['@prisma/client', '@prisma/adapter-pg', 'pg'],
    devDeps: ['prisma', '@types/pg', 'dotenv'],
    rootFiles: [
      '`prisma/` — Prisma schema (`schema.prisma`) and migrations folder',
      '`prisma.config.ts` — Prisma CLI configuration',
      '`.env` — Database URL used exclusively by the Prisma CLI during migrations/generation'
    ],
    serverExternalPackages: ['pg'],
    setupInstructions: (src) => `### Database Setup (Prisma)

> **Path check:** \`prisma/schema.prisma\` outputs the generated client to \`../${src}/generated/prisma\`. If you place \`${src}/\` inside \`src/\` in your Next.js app (i.e. \`src/${src}/\`), update the \`output\` path in \`prisma/schema.prisma\` accordingly.

Prisma CLI reads \`DATABASE_URL\` from the root \`.env\` file when running migrations. Run migrations and generate the client for both your development database and your \`*_test\` database:

\`\`\`bash
npx prisma migrate dev --name init
npx prisma generate
\`\`\``
  },
  drizzle: {
    label: 'Drizzle ORM (PostgreSQL)',
    runtimeDeps: ['drizzle-orm', 'pg'],
    devDeps: ['@types/pg', 'drizzle-kit', 'dotenv'],
    rootFiles: [
      '`drizzle.config.ts` — Drizzle Kit configuration',
      '`drizzle/` — Generated SQL migrations folder (after running `drizzle-kit generate`)',
      '`.env` — Database URL used by `drizzle-kit` CLI during migrations'
    ],
    serverExternalPackages: ['pg'],
    setupInstructions: (src) => `### Database Setup (Drizzle)

> **Path check:** Verify that \`schema\` in \`drizzle.config.ts\` points to the actual location of \`${src}/schemas/index.schemas.ts\` inside your Next.js project (for example \`./${src}/schemas/index.schemas.ts\` or \`./src/${src}/schemas/index.schemas.ts\`).

Drizzle Kit reads \`DATABASE_URL\` from the root \`.env\` file. Generate and apply migrations for both your development database and your \`*_test\` database:

\`\`\`bash
npx drizzle-kit generate
npx drizzle-kit migrate
\`\`\``
  },
  none: {
    label: 'Standalone (No Database)',
    runtimeDeps: [],
    devDeps: [],
    rootFiles: [],
    serverExternalPackages: [],
    setupInstructions: () => ''
  }
}

export const nextReadme = (options: ProjectConfig): string => {
  const src = options.sourceFolderName
  const orm = ORM_CONFIG[options.selectedOrm]
  const hasDb = options.selectedOrm !== 'none'

  const runtimeDeps = ['bcrypt', 'pino', 'pino-pretty', 'uuid', 'zod', ...orm.runtimeDeps]
  const devDeps = ['@types/bcrypt', 'cross-env', 'vitest', 'tsx', ...orm.devDeps]
  const externalPackages = ['bcrypt', 'pino', 'pino-pretty', ...orm.serverExternalPackages]

  const ormRootFilesList = orm.rootFiles.length > 0
    ? `\n${orm.rootFiles.map((item) => `  - ${item}`).join('\n')}`
    : ''

  const envDbRow = hasDb
    ? `\n| \`DATABASE_URL\` | PostgreSQL connection string (must end with \`_test\` in \`.env.test\`) | \`postgres://user:pass@localhost:5432/dbname\` | Yes |`
    : ''

  const dbGuardSection = hasDb
    ? `
### Test Database Safety Guard (\`.env.test\`)

To prevent accidental data loss in development or production, \`${src}/configs/envConfig.ts\` enforces \`dbGuard\` whenever \`NODE_ENV=test\`.
The database name configured in \`.env.test\` **must end with \`_test\`** (e.g. \`dbname_test\`), otherwise tests will abort with:

\`\`\`text
Error: Tests can only be run against a "*_test" database
\`\`\`
`
    : ''

  const ormSetup = orm.setupInstructions(src)

  return `# Next.js Server Module — \`${src}\` (${orm.label})

> **Important: Read this before copying files**
>
> This generated directory is **not** a complete Next.js application. It is a **temporary sandbox workspace** set up **solely to let you run tests and ESLint** on the generated server-side code before integrating it into your actual Next.js project.

---

## 1. What to Move to Your Next.js Project (and What NOT to Move)

### ✅ Move / Copy into your Next.js project

1. **Server code folder:**
   - **\`${src}/\`** — Place this folder inside your Next.js project (at the project root, or inside \`src/\` if your Next.js project uses a \`src/\` directory).
2. **Root files (copy to the root of your Next.js project):**
   - \`.env.example\`, \`.env.local\`, \`.env.test\` *(if your Next.js project already has a \`.env.local\`, merge the variables instead of overwriting it)*
   - \`vitest.config.ts\` — Vitest configuration (automatically loads \`.env.test\`)${ormRootFilesList}

### ❌ Do NOT copy into your Next.js project (Sandbox-only files)

The following files exist **only** so you can run tests and ESLint inside this generated folder. **Do not overwrite** the ones in your existing Next.js project:

- \`package.json\` — Sandbox dependencies & scripts only (install the required packages listed in Section 2 into your Next.js app instead).
- \`tsconfig.json\` — Sandbox TypeScript configuration.
- \`eslint.config.mjs\` — Next.js 16 lint configuration used only to verify this folder.
- \`.gitignore\` — Sandbox ignore rules.

---

## 2. Dependencies to Install in Your Next.js Project

Your Next.js project already includes \`next\`, \`react\`, \`typescript\`, and \`eslint\`. Install the following packages required by the \`${src}/\` server module:

### Runtime Dependencies

\`\`\`bash
# pnpm
pnpm add ${runtimeDeps.join(' ')}

# npm
npm install ${runtimeDeps.join(' ')}
\`\`\`

### Development & Testing Dependencies

\`\`\`bash
# pnpm
pnpm add -D ${devDeps.join(' ')}

# npm
npm install -D ${devDeps.join(' ')}
\`\`\`

### Optional: Test Scripts for Your Next.js \`package.json\`

Add these scripts to your Next.js project's \`package.json\` if you want to run the included test suites there:

\`\`\`json
{
  "scripts": {
    "test:unit": "cross-env APP_ENV=unit vitest run",
    "test:e2e": "cross-env APP_ENV=e2e vitest run"
  }
}
\`\`\`

### Next.js \`serverExternalPackages\` Tip

Because packages like \`pino\`, \`bcrypt\`, and native database drivers should not be bundled by Next.js, add them to \`serverExternalPackages\` in your \`next.config.ts\` (or \`next.config.mjs\`):

\`\`\`ts
const nextConfig = {
  serverExternalPackages: [${externalPackages.map((pkg) => `'${pkg}'`).join(', ')}]
}

export default nextConfig
\`\`\`

---

## 3. Environment Variables

| Variable | Description | Default / Example | Required |
| :--- | :--- | :--- | :--- |
| \`USER_IMG\` | Default user profile image URL | \`https://www.gravatar.com/avatar/?d=mp\` | No (has fallback) |
| \`LOG_ERRORS\` | Set to \`"false"\` to disable error logging | \`"true"\` | No |${envDbRow}
${dbGuardSection}${ormSetup ? `\n---\n\n${ormSetup}\n` : ''}
---

## 4. Verifying This Sandbox Before Integrating

You can install dependencies and run the linter and test suite **inside this generated folder** to make sure everything passes before moving files into your Next.js project:

\`\`\`bash
pnpm install       # or npm install
pnpm lint          # verify ESLint (Next.js 16 rules)
pnpm test:unit     # run unit tests
pnpm test:e2e      # run end-to-end / database tests
\`\`\`

Once verified, copy the files listed in **Section 1** into your Next.js project, install the packages from **Section 2**, and you can safely delete this temporary sandbox folder.
`
}
