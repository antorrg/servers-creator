# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.0.8] - 2026-12-12

### Fixed

- Fixed a syntax error (`Parsing error: '}' expected`) in generated `errorHandlers.test.ts` files for **Express** and **Fastify** projects by restoring the outer `describe` closing brace in `errors.template.ts` and removing duplicate closing braces from framework test snippets.
- Removed unused `refreshToken` (`refreshModel`) legacy remnants from Sequelize model and snippet templates.
- Added automated template syntax verification tests covering `errorHandlers.test.ts` across all frameworks and Sequelize dialect resolution (`tests/sequelizeDialects.test.ts`).

## [0.0.7] - 2026-12-10

### Fixed

- Fixed relative `.js` module import resolution in generated Next.js server modules (`createNextServer`) for full compatibility with Next.js 16 Turbopack and `moduleResolution: "bundler"`.
- Added `src/creators/normalizeBundlerImports.ts` (`stripRelativeJsExtensions` / `normalizeNextFile`) to strip trailing `.js` extensions from relative imports, re-exports, dynamic `import()`, and Vitest `vi.mock()` calls exclusively during Next.js generation without affecting Express or Fastify templates.
- Added unit tests for `normalizeBundlerImports` in `tests/normalizeBundlerImports.test.ts`.

## [0.0.6] - 2026-12-10

### Added

- **Next.js Server Module Scaffolding (`next-backend-sandbox`)**:
  - Enabled the `2) Next.js server` option in the interactive CLI wizard with PostgreSQL support for **Sequelize v6**, **Prisma v7**, and **Drizzle ORM**.
  - Added Next.js Server Actions (`user.actions.ts`, `log.actions.ts`), Zod validation utilities (`zodValidator`, `uuidSchema`), structured `responder` helper, `withErrorHandler` Server Action error adapter (re-throwing Next.js internal `NEXT_REDIRECT` / `NEXT_NOT_FOUND` errors), and full Vitest unit test suites.
  - Added a dedicated integration `README.md` generator for Next.js modules detailing sandbox-only files vs. movable files, required runtime/dev dependencies, `serverExternalPackages` hints, `dbGuard`, and ORM setup.
  - Added automatic `.env.test` loading via native `node:process` (`loadEnvFile`) in the Next.js `vitest.config.ts` template.
- **Authentication & CSRF Testing Guide**:
  - Added a step-by-step `auth-guide.md` document for session-enabled Express and Fastify projects explaining cookie/session flow, CSRF headers (`XSRF-TOKEN` / `x-csrf-token`), and testing with Postman, Insomnia, or Thunder Client.
- **ESLint Exception Documentation**:
  - Documented Exception `002 — Unused _imageInfo Parameter in mockImageDeleteService` in `docs/explanation/typescript-eslint-exceptions.md` and linked it in `shared/dependencies.ts`.

### Changed

- Updated root `README.md` with the Next.js Server Module stack matrix, updated wizard flow, collapsible `<details>` directory structures, and `dbGuard` / automatic session invalidation documentation.
- Added `nextjs` and `drizzle` keywords to `package.json`.
- Replaced anonymous default exports in Sequelize model templates (`user.model.ts`, `log.model.ts`, `refreshToken.model.ts`, `index.model.ts`) and `drizzle.config.ts` with named exports for Next.js ESLint compatibility (`import/no-anonymous-default-export`).
- Updated `drizzle.config.ts` to use `import 'dotenv/config'` and dynamic `${sourceFolderName}` schema paths instead of a hardcoded `./src` path.
- Added `**/generated/**` and `drizzle/**` to `globalIgnores` in the generated Next.js `eslint.config.mjs`.

### Fixed

- Fixed `.ts` local import extensions to `.js` in Prisma and Drizzle `BaseRepository.test.ts` templates.
- Fixed `processError` catch-block variable mismatch (`error` vs `err`) in `errorHandlers.test.ts` template (`errorTest.ts`).
- Fixed Next.js error exports (`AppError` re-export in `configs/errors.ts`), `dbGuard(getRequiredEnv('DATABASE_URL'))` call order in Next.js `envConfig.ts`, and missing `bcrypt` / `@types/bcrypt` and conditional `dotenv` dependencies in the Next.js sandbox `package.json`.

## [0.0.5] 2026-11-22

### Added

- Added `dbGuard` validation in `envConfig.ts` for database-backed templates to ensure test suites (`NODE_ENV=test`) only run against a `*_test` database.
- Added automatic cryptographic `SESSION_SECRET` generation (`crypto.randomBytes`) for `.env.development`, `.env.test`, and `.env.production` when session authentication is enabled.
- Added documentation in generated README templates explaining `.env.test` configuration and the `*_test` database safety guard.

### Changed

- Removed hardcoded database name assertion (`vgametest`) from generated `EnvDb.test.ts` in favor of `dbGuard`.
- Defaulted `.env.test` `DATABASE_URL` to a `dbname_test` suffix with an inline warning comment.

## [0.0.4] 2026-11-21

### Added

- Added automatic invalidation of active user sessions after password changes, role or account-status updates, and user deletion.
- Added a session-invalidation callback to `UserService`, keeping session-store infrastructure outside the service/application domain layer.
- Added `destroyByUserId()` support to session adapters for Sequelize, Prisma, and Drizzle generated projects.
- Added dependency-injection wiring so `UserService` delegates session cleanup to the configured session adapter.

### Changed

- Updated session adapters to identify and remove persisted sessions by searching serialized session data for the associated user ID.
- Updated generated session-store implementations and dependency wiring to use the optional `destroyByUserId` session-adapter contract consistently.

## [0.0.3] - 2026-10-21

### Added

- Added deliberate ESLint exception documentation (`001 — Use of any in Prisma BaseRepository Generics`) in `docs/explanation/typescript-eslint-exceptions.md` explaining Prisma model delegate parameter contravariance.

### Changed

- **Sequelize Repository Layer**:
  - Strongly typed `BaseRepository` with `TModel extends Model = Model` and `parserFn: (model: TModel) => TDTO`.
  - Replaced `any` assertions in queries with Sequelize native `WhereOptions` and `Order` types.
  - Used native `model.get()` in `BaseRepository.delete` instead of `any` property access.
  - Strongly typed `UserRepository` with `UserDb` model, eliminating `model as any` and `record: any`.
  - Typed `createSeedRandomElements` helper with `CreationAttributes<UserDb>[]`.
- **Fastify Infrastructure**:
  - Replaced `(err as any).statusCode` and `(err as any).status` with safe type narrowing via `Record<string, unknown>`.
  - Replaced `Record<string, any>` in `SessionData` with `Partial<Session> & Record<string, unknown>`.
  - Typed Fastify session configuration with `FastifySessionOptions` and `SessionStore` from `@fastify/session`.
  - Resolved `DbSessionStore` constructor options with strongly typed `ResolvedSessionStoreOptions` without `as any`.
- **Fastify Standalone App**:
  - Replaced empty `ServiceResponse<T>` interface with type alias `export type ServiceResponse<T> = T`.
  - Updated `IGenericService.delete` and `UserService.delete` return types to `ServiceResponse<string>` to match the deletion message return value.

### Fixed

- Fixed switch/case indentation and trailing comma in standalone Fastify `logger.ts`.
- Fixed ESLint function spacing (`space-before-function-paren`) and unused parameter warnings in Fastify controllers and auth pre-handlers.
- Linked `eslint-disable-line` directives in Prisma `BaseRepository` directly to Exception `001`.

## [0.0.2] - 2026-10-18

### Changed

- Reverting from Sequelize 7 alpha-48 to Sequelize 6 for greater stability; version 7 is being retained and will be released as an optional feature in a future patch.
- Adjust the structure of generated READMEs for better consistency

### Fixed

- Fixed runtime imports in Sequelize session model template (`Model` and `DataTypes` imported as values instead of types).
- Fixed error propagation in Drizzle database startup and teardown.

## [0.0.1]

### Add

- Functionality was added for drizzle-orm

- Server functionalities were downloaded and tested.

- Fix errors in imports and names

## [0.0.1-beta.2]

### Changed

- Fix errors in cli

## [0.0.1-beta.1] - 2026-10-07

### Changed

- Fix errors in imports on standAlone templates.
- Customize logSuccessMessage function

## [0.0.1-beta.0] - 2026-10-07

### Added

- Initial release of the interactive TypeScript backend generator.
- Support for Express and Fastify projects.
- PostgreSQL integration with Prisma or Sequelize.
- Standalone project generation without a database.
- Optional session and cookie authentication scaffolding.
- Feature-first project structure with shared utilities and configuration.
- Preconfigured logging, error handling, and environment configuration.
- Generated project documentation.
