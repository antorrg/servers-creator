import path from "node:path";
import { stripTypeScriptTypes } from "node:module";
import { describe, it, expect } from "vitest";
import * as temp from "../src/templates/index.templates.js";
import { normalizeNextFile } from "../src/creators/normalizeBundlerImports.js";
import { getSequelizeDialect } from "../src/templates/persistence/sequelize/dbSelector.js";
import type { FileConstructor, ProjectConfig } from "../src/types.js";

function assertGeneratedFilesHealthy(files: FileConstructor[], normalize = false) {
  const pathSet = new Set(files.map((f) => f.path));

  for (const f of files) {
    const content = normalize ? normalizeNextFile(f.path, f.file) : f.file;

    if (f.path === "/package.json") {
      expect(() => JSON.parse(content), `Invalid JSON in ${f.path}`).not.toThrow();
    }

    if (f.path.endsWith(".ts")) {
      expect(
        () => stripTypeScriptTypes(content, { mode: "transform" }),
        `Syntax error in ${f.path}`
      ).not.toThrow();

      const importLines = content
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => /^import\s/.test(l));
      expect(
        new Set(importLines).size,
        `Duplicate import line in ${f.path}`
      ).toBe(importLines.length);

      const relImportRegex = /from\s+['"](\.\.?\/[^'"]+)['"]/g;
      let match: RegExpExecArray | null;
      while ((match = relImportRegex.exec(content)) !== null) {
        const spec = match[1].replace(/\.js$/, "");
        const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(f.path), spec));
        const candidates = [`${resolved}.ts`, `${resolved}/index.ts`];
        expect(
          candidates.some((c) => pathSet.has(c)),
          `Broken relative import "${match[1]}" in ${f.path}`
        ).toBe(true);
      }
    }
  }
}

describe("Sequelize Dialects (PostgreSQL vs SQLite)", () => {
  const baseElectronOptions: ProjectConfig = {
    projectType: "electronNode",
    projectName: "electron-backend-sandbox",
    jsonProjectName: "electron-backend-sandbox",
    sourceFolderName: "backend",
    targetDir: "/tmp",
    selectedServer: "electron",
    selectedDb: "sqlite",
    selectedOrm: "sequelize",
    selectedAuth: "auth-null",
    swaggerOption: false,
  };

  const baseExpressOptions: ProjectConfig = {
    projectType: "webServer",
    projectName: "express-pg-app",
    jsonProjectName: "express-pg-app",
    sourceFolderName: "src",
    targetDir: "/tmp",
    selectedServer: "express",
    selectedDb: "postgresql",
    selectedOrm: "sequelize",
    selectedAuth: "auth-null",
    swaggerOption: false,
  };

  it("selects sqlite dialect with sqlite3 deps, DataTypes.JSON, and Op.like", () => {
    const dialect = getSequelizeDialect(baseElectronOptions);
    expect(dialect.dbName).toBe("sqlite");
    expect(dialect.deps.deps).toContain('"sqlite3"');
    expect(dialect.deps.deps).not.toContain('"pg"');
    expect(dialect.logModel.file).toContain("DataTypes.JSON");
    expect(dialect.logModel.file).not.toContain("DataTypes.ARRAY");
    expect(dialect.loggerServiceDb.file).toContain("Op.like");
    expect(dialect.loggerServiceDb.file).not.toContain("Op.iLike");
  });

  it("preserves postgresql dialect for Express/Fastify/Next.js without regressions", () => {
    const dialect = getSequelizeDialect(baseExpressOptions);
    expect(dialect.dbName).toBe("postgresql");
    expect(dialect.deps.deps).toContain('"pg"');
    expect(dialect.deps.deps).toContain('"pg-hstore"');
    expect(dialect.logModel.file).toContain("DataTypes.ARRAY");
    expect(dialect.loggerServiceDb.file).toContain("Op.iLike");
  });

  it("generates a syntactically valid Electron + Sequelize (SQLite) project with custom source folder", () => {
    const files = [
      ...temp.sequelizeBase(baseElectronOptions),
      ...temp.electronBaseServer(baseElectronOptions),
      ...temp.loggerTs(baseElectronOptions),
      ...temp.errorsTemplate(baseElectronOptions),
      ...temp.baseApp(baseElectronOptions),
    ].flat(1);

    assertGeneratedFilesHealthy(files, true);

    const paths = new Set(files.map((f) => f.path));
    expect(paths.has("/backend/ipc/ipc.types.ts")).toBe(true);
    expect(paths.has("/backend/ipc/testHelpers/mockIpcMain.help.ts")).toBe(true);
    expect(paths.has("/backend/index.server.ts")).toBe(true);
    expect(paths.has("/backend/index.server.test.ts")).toBe(true);
    expect(paths.has("/public/images/default-user.svg")).toBe(true);

    const pkg = JSON.parse(files.find((f) => f.path === "/package.json")!.file);
    expect(pkg.dependencies.sqlite3).toBeDefined();
    expect(pkg.dependencies.pg).toBeUndefined();

    const tsconfig = files.find((f) => f.path === "/tsconfig.json")!.file;
    expect(tsconfig).toContain('"backend/**/*.ts"');

    const eslint = files.find((f) => f.path === "/eslint.config.mjs")!.file;
    expect(eslint).toContain("files: ['backend/**/*.ts']");

    const loggerFile = files.find((f) => f.path === "/backend/configs/logger.ts")!.file;
    expect(loggerFile).toContain("envConfig.LogsDir");
  });

  it("generates valid Sequelize PostgreSQL files for Express without regressions", () => {
    const files = [
      ...temp.sequelizeBase(baseExpressOptions),
      ...temp.baseServer(baseExpressOptions),
      ...temp.loggerTs(baseExpressOptions),
    ].flat(1);

    const pkg = JSON.parse(files.find((f) => f.path === "/package.json")!.file);
    expect(pkg.dependencies.pg).toBeDefined();
    expect(pkg.dependencies["pg-hstore"]).toBeDefined();
    expect(pkg.dependencies.sqlite3).toBeUndefined();

    const sequelizeFiles = temp.sequelizeBase(baseExpressOptions);
    for (const f of sequelizeFiles) {
      if (f.path.endsWith(".ts")) {
        expect(
          () => stripTypeScriptTypes(f.file, { mode: "transform" }),
          `Syntax error in ${f.path}`
        ).not.toThrow();
      }
    }

    const logModel = sequelizeFiles.find((f) => f.path === "/src/models/log.model.ts")!.file;
    expect(logModel).toContain("DataTypes.ARRAY");

    const loggerDb = temp
      .loggerTs(baseExpressOptions)
      .find((f) => f.path === "/src/configs/logger/LoggerServiceDb.ts")!.file;
    expect(loggerDb).toContain("Op.iLike");
    expect(() => stripTypeScriptTypes(loggerDb, { mode: "transform" })).not.toThrow();
  });

  it("generates syntactically valid errorHandlers.test.ts for all 4 frameworks", () => {
    const configs: ProjectConfig[] = [
      baseExpressOptions,
      { ...baseExpressOptions, selectedServer: "fastify" },
      { ...baseExpressOptions, projectType: "nextServer", selectedServer: "nextjs" },
      baseElectronOptions,
    ];

    for (const cfg of configs) {
      const errFiles = temp.errorsTemplate(cfg);
      const testFile = errFiles.find((f) => f.path.endsWith("/errorHandlers.test.ts"))!;
      expect(
        () => stripTypeScriptTypes(testFile.file, { mode: "transform" }),
        `Syntax error in errorHandlers.test.ts for ${cfg.selectedServer}`
      ).not.toThrow();
    }
  });
});
