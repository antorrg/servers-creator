# Next.js Server Module — `coco` (Sequelize v6 (PostgreSQL))

> **Important: Read this before copying files**
>
> This generated directory is **not** a complete Next.js application. It is a **temporary sandbox workspace** set up **solely to let you run tests and ESLint** on the generated server-side code before integrating it into your actual Next.js project.

---

## 1. What to Move to Your Next.js Project (and What NOT to Move)

### ✅ Move / Copy into your Next.js project

1. **Server code folder:**
   - **`coco/`** — Place this folder inside your Next.js project (at the project root, or inside `src/` if your Next.js project uses a `src/` directory).
2. **Root files (copy to the root of your Next.js project):**
   - `.env.example`, `.env.local`, `.env.test` *(if your Next.js project already has a `.env.local`, merge the variables instead of overwriting it)*
   - `vitest.config.ts` — Vitest configuration (automatically loads `.env.test`)

### ❌ Do NOT copy into your Next.js project (Sandbox-only files)

The following files exist **only** so you can run tests and ESLint inside this generated folder. **Do not overwrite** the ones in your existing Next.js project:

- `package.json` — Sandbox dependencies & scripts only (install the required packages listed in Section 2 into your Next.js app instead).
- `tsconfig.json` — Sandbox TypeScript configuration.
- `eslint.config.mjs` — Next.js 16 lint configuration used only to verify this folder.
- `.gitignore` — Sandbox ignore rules.

---

## 2. Dependencies to Install in Your Next.js Project

Your Next.js project already includes `next`, `react`, `typescript`, and `eslint`. Install the following packages required by the `coco/` server module:

### Runtime Dependencies

```bash
# pnpm
pnpm add bcrypt pino pino-pretty uuid zod sequelize pg pg-hstore

# npm
npm install bcrypt pino pino-pretty uuid zod sequelize pg pg-hstore
```

### Development & Testing Dependencies

```bash
# pnpm
pnpm add -D @types/bcrypt cross-env vitest tsx @types/pg

# npm
npm install -D @types/bcrypt cross-env vitest tsx @types/pg
```

### Optional: Test Scripts for Your Next.js `package.json`

Add these scripts to your Next.js project's `package.json` if you want to run the included test suites there:

```json
{
  "scripts": {
    "test:unit": "cross-env APP_ENV=unit vitest run",
    "test:e2e": "cross-env APP_ENV=e2e vitest run"
  }
}
```

### Next.js `serverExternalPackages` Tip

Because packages like `pino`, `bcrypt`, and native database drivers should not be bundled by Next.js, add them to `serverExternalPackages` in your `next.config.ts` (or `next.config.mjs`):

```ts
const nextConfig = {
  serverExternalPackages: ['bcrypt', 'pino', 'pino-pretty', 'sequelize', 'pg', 'pg-hstore']
}

export default nextConfig
```

---

## 3. Environment Variables

| Variable | Description | Default / Example | Required |
| :--- | :--- | :--- | :--- |
| `USER_IMG` | Default user profile image URL | `https://www.gravatar.com/avatar/?d=mp` | No (has fallback) |
| `LOG_ERRORS` | Set to `"false"` to disable error logging | `"true"` | No |
| `DATABASE_URL` | PostgreSQL connection string (must end with `_test` in `.env.test`) | `postgres://user:pass@localhost:5432/dbname` | Yes |

### Test Database Safety Guard (`.env.test`)

To prevent accidental data loss in development or production, `coco/configs/envConfig.ts` enforces `dbGuard` whenever `NODE_ENV=test`.
The database name configured in `.env.test` **must end with `_test`** (e.g. `dbname_test`), otherwise tests will abort with:

```text
Error: Tests can only be run against a "*_test" database
```

---

### Database Setup (Sequelize)

Ensure PostgreSQL is running and create both your development database (configured in `.env.local`) and your test database ending in `_test` (configured in `.env.test`).

Models live inside `coco/models/`. You can initialize tables via `startUp(true, false)` from `coco/configs/database.ts` (passing `true` as the second argument runs `sync({ force: true })` and wipes existing data), or manage migrations with `sequelize-cli`.

---

## 4. Verifying This Sandbox Before Integrating

You can install dependencies and run the linter and test suite **inside this generated folder** to make sure everything passes before moving files into your Next.js project:

```bash
pnpm install       # or npm install
pnpm lint          # verify ESLint (Next.js 16 rules)
pnpm test:unit     # run unit tests
pnpm test:e2e      # run end-to-end / database tests
```

Once verified, copy the files listed in **Section 1** into your Next.js project, install the packages from **Section 2**, and you can safely delete this temporary sandbox folder.
