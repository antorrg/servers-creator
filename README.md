# servers-creator

An interactive, zero-dependency native Node.js CLI tool to scaffold production-oriented TypeScript backend projects, web servers, Next.js server modules, and database setups in seconds.

[![npm version](https://img.shields.io/npm/v/servers-creator/latest.svg)](https://www.npmjs.com/package/servers-creator)
[![npm downloads](https://img.shields.io/npm/dm/servers-creator.svg)](https://www.npmjs.com/package/servers-creator)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0%2B-blue.svg)](https://www.typescriptlang.org/)

---

## Key Features

- **Zero Heavy CLI Dependencies**: Built with native Node.js interactive prompts for minimal setup overhead and instant startup.
- **Framework & Architecture Options**:
  - **Express 5** & **Fastify 5** full standalone TypeScript web servers.
  - **Next.js Server Module** (Server Actions + Zod validation + PostgreSQL) generated inside a self-contained test & lint sandbox (`next-backend-sandbox`) ready to integrate into existing Next.js apps.
- **ORM & Database Support**:
  - ✅ **Prisma v7** (PostgreSQL)
  - ✅ **Sequelize v6** (PostgreSQL)
  - ✅ **Drizzle ORM v0.45** (PostgreSQL)
  - ✅ **Standalone / No DB** (Express / Fastify)
  - 🔄 **Mongoose** *(Roadmap)*
- **Authentication Scaffolding**: Session & Cookie authentication with CSRF protection and automatic session invalidation (Express & Fastify with DB).
- **Feature-First Architecture**: Clean, feature-oriented directory structure separating features, configurations, and shared layers.
- **Production Readiness**: Pre-configured Pino logger, central error handling, typed environment configuration, ESLint, and Vitest test suites.

---

## Supported Stack Matrix

| Target / Framework | ORM / Persistence | Auth | Status |
| :--- | :--- | :--- | :---: |
| **Express 5** | **Prisma (PostgreSQL)** | None / Session & Cookie | ✅ **Ready** |
| **Express 5** | **Sequelize (PostgreSQL)** | None / Session & Cookie | ✅ **Ready** |
| **Express 5** | **Drizzle ORM (PostgreSQL)** | None / Session & Cookie | ✅ **Ready** |
| **Fastify 5** | **Prisma (PostgreSQL)** | None / Session & Cookie | ✅ **Ready** |
| **Fastify 5** | **Sequelize (PostgreSQL)** | None / Session & Cookie | ✅ **Ready** |
| **Fastify 5** | **Drizzle ORM (PostgreSQL)** | None / Session & Cookie | ✅ **Ready** |
| **Express / Fastify** | **Standalone (No DB)** | None | ✅ **Ready** |
| **Next.js Server Module** | **Prisma (PostgreSQL)** | None | ✅ **Ready** |
| **Next.js Server Module** | **Sequelize (PostgreSQL)** | None | ✅ **Ready** |
| **Next.js Server Module** | **Drizzle ORM (PostgreSQL)** | None | ✅ **Ready** |
| **Electron Node Backend** | Various | Various | 🔄 *Roadmap* |

---

## Quick Start

You don't need to install anything globally! Run the CLI using your preferred package manager:

```bash
npx servers-creator
```

Or with `pnpm` / `yarn`:

```bash
pnpm dlx servers-creator
# or
yarn servers-creator
```

---

## Interactive Wizard Flow

When you execute `servers-creator`, the CLI guides you through an interactive prompt:

1. **Project Type**: Choose target architecture:
   - `1) Web server` (Express 5 / Fastify 5)
   - `2) Next.js server` (Server Actions backend module in a `next-backend-sandbox` workspace)
2. **Project Name** *(Web server only)*: Enter your project folder name (default: `my-server`). For Next.js server modules, a temporary `next-backend-sandbox` folder is created automatically for local testing and linting before integrating into your Next.js app.
3. **Source Directory**: Choose the primary code directory (default: `src` for Web servers, `api` for Next.js server modules).
4. **Framework & Database**:
   - **Web server**: Express or Fastify with Prisma, Sequelize, Drizzle ORM (PostgreSQL), or Standalone (No DB).
   - **Next.js server**: Sequelize, Prisma, or Drizzle ORM (PostgreSQL).
5. **Authentication** *(Web servers with DB only)*: Choose between `None` or `Session-based authentication` (Session + Cookies + CSRF).

---

## Generated Directory Structures

<details open>
<summary><strong>Web Server (Express 5 / Fastify 5 — Feature-First Architecture, Prisma example)</strong></summary>

```text
my-api/
├── src/
│   ├── index.ts                # Application entrypoint & server bootstrap
│   ├── app.ts                  # Express / Fastify setup & middleware pipeline
│   ├── routes.ts               # Main API routing table (/api/v1/...)
│   ├── configs/                # DB connection, Pino logger, Error handlers & envConfig
│   ├── features/               # Feature-first modules
│   │   ├── auth/               # Authentication routes, controllers & tests (if enabled)
│   │   ├── user/               # User management feature module
│   │   └── system-logs/        # Audit & system log endpoints
│   └── shared/                 # Repositories, auth middlewares/preHandlers & utilities
├── prisma/                     # Database models & migrations (if Prisma selected)
├── prisma.config.ts            # Prisma CLI configuration (if Prisma selected)
├── .env.example                # Environment variable placeholders
├── .env.development            # Local development environment configuration
├── .env.test                   # Test environment configuration (*_test DB guard)
├── .env.production             # Production environment configuration
├── package.json                # Pre-configured scripts & dependencies
├── tsconfig.json               # Optimized TypeScript setup
├── vitest.config.ts            # Vitest testing setup
└── README.md                   # Complete generated project documentation
```

</details>

<details>
<summary><strong>Next.js Server Module (<code>next-backend-sandbox/</code> — Server Actions + PostgreSQL)</strong></summary>

> Generates a temporary test & lint sandbox. After verifying tests and ESLint locally, copy `<api>/`, `.env.*`, `vitest.config.ts`, and ORM root files (e.g., `prisma/` or `drizzle.config.ts`) into your existing Next.js project — following the generated `README.md` integration guide.

```text
next-backend-sandbox/
├── api/                        # Movable backend module (named as chosen in wizard)
│   ├── actions/                # Next.js Server Actions + unit tests (user, logs)
│   ├── configs/                # DB connection, Pino logger, Error handlers & envConfig
│   ├── features/               # Feature modules (user, system-logs) & Zod schemas
│   ├── models/ | schemas/      # Sequelize models or Drizzle schemas (depending on ORM)
│   └── shared/                 # Repositories, responder, zodValidator & utilities
├── prisma/                     # Prisma schema & migrations (if Prisma selected)
├── .env.example / .env.local / .env.test
├── vitest.config.ts            # Vitest config with automatic .env.test loading
├── package.json                # Sandbox-only scripts (lint, test:unit, test:e2e)
├── eslint.config.mjs           # Sandbox-only Next.js 16 ESLint config
├── tsconfig.json               # Sandbox-only TypeScript config
└── README.md                   # Step-by-step Next.js integration & dependency guide
```

</details>

---

## Security by Default

- **Unique secrets per environment**: Every generated project with session auth gets its own cryptographically secure `SESSION_SECRET` for `development`, `test`, and `production`, created at scaffold time with Node's `crypto.randomBytes(32)` (256 bits) — no hardcoded or shared defaults.
- **Test Database Guard (`dbGuard`)**: All database-backed templates validate `DATABASE_URL` in `envConfig.ts` when `NODE_ENV=test`, aborting immediately if the target database name does not end with `_test` to protect development and production data.
- **Automatic Session Invalidation**: Session-enabled backends automatically destroy active user sessions (`destroyByUserId`) on password changes, role/status updates, or user deletion.
- **Safe `.gitignore`**: All `.env*` files are ignored except `.env.example`, which only contains placeholders.

---

## Local Development & Contributing

To contribute to `servers-creator` or test changes locally:

1. **Clone the repository**:

   ```bash
   git clone https://github.com/antorrg/servers-creator.git
   cd servers-creator
   ```

2. **Install dependencies**:

   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Build the CLI**:

   ```bash
   npm run build
   ```

4. **Run the CLI locally**:

   ```bash
   npm start
   ```

---

## License

This project is licensed under the [MIT License](LICENSE).  
MIT © 2026 - [antorrg-software](https://github.com/antorrg)
