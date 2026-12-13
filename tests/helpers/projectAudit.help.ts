import path from "node:path";
import { stripTypeScriptTypes } from "node:module";
import { expect } from "vitest";
import * as temp from "../../src/templates/index.templates.js";
import { serverByOrmSelector } from "../../src/creators/common.js";
import { normalizeNextFile } from "../../src/creators/normalizeBundlerImports.js";
import type { FileConstructor, ProjectConfig } from "../../src/types.js";

// `@types/node` v26 narrows `mode` to `"strip"`, while Node 24 still supports `"transform"` (needed for TS `enum`).
const stripTs = stripTypeScriptTypes as (
  code: string,
  options?: { mode?: "strip" | "transform"; sourceUrl?: string }
) => string;

export function assertValidTypeScriptSyntax(code: string, message: string): void {
  expect(() => stripTs(code, { mode: "transform" }), message).not.toThrow();
}

/**
 * Generates the exact in-memory file set that the CLI creators produce
 * for a given ProjectConfig, without touching the filesystem.
 */
export function generateProjectFiles(config: ProjectConfig): FileConstructor[] {
  const ormFiles = serverByOrmSelector(config);

  let rawFiles: FileConstructor[];
  let shouldNormalizeBundler = false;

  if (config.projectType === "webServer") {
    rawFiles = [
      ...ormFiles,
      ...temp.baseServer(config),
      ...temp.loggerTs(config),
      ...temp.errorsTemplate(config),
      ...temp.baseApp(config),
      ...temp.readmeGenerator(config),
    ].flat(1);
  } else if (config.projectType === "nextServer") {
    shouldNormalizeBundler = true;
    rawFiles = [
      ...ormFiles,
      ...temp.nextBaseServer(config),
      ...temp.loggerTs(config),
      ...temp.errorsTemplate(config),
      ...temp.baseApp(config),
    ].flat(1);
  } else if (config.projectType === "electronNode") {
    shouldNormalizeBundler = true;
    rawFiles = [
      ...ormFiles,
      ...temp.electronBaseServer(config),
      ...temp.loggerTs(config),
      ...temp.errorsTemplate(config),
      ...temp.baseApp(config),
    ].flat(1);
  } else {
    throw new Error(`Unsupported projectType in test helper: ${config.projectType}`);
  }

  if (!shouldNormalizeBundler) {
    return rawFiles;
  }

  return rawFiles.map((f) => ({
    path: f.path,
    file: normalizeNextFile(f.path, f.file),
  }));
}

/**
 * Returns true if a resolved import path points to files generated at runtime
 * by an ORM CLI (e.g., `prisma generate` -> `<src>/generated/prisma/...`).
 */
function isRuntimeGeneratedImport(resolvedPosixPath: string, config: ProjectConfig): boolean {
  if (config.selectedOrm === "prisma") {
    const prismaGenPrefix = `/${config.sourceFolderName}/generated/prisma`;
    return resolvedPosixPath === prismaGenPrefix || resolvedPosixPath.startsWith(`${prismaGenPrefix}/`);
  }
  return false;
}

/**
 * Runs structural, JSON, TypeScript syntax, duplicate-import, and
 * relative-import integrity checks across every generated file.
 */
export function assertGeneratedProjectHealthy(
  files: FileConstructor[],
  config: ProjectConfig
): void {
  expect(files.length, "Expected generator to emit files").toBeGreaterThan(0);

  const normalizedPaths = files.map((f) => path.posix.normalize(f.path));
  const pathSet = new Set(normalizedPaths);

  // 1. No duplicate output paths
  if (pathSet.size !== normalizedPaths.length) {
    const seen = new Set<string>();
    const duplicates: string[] = [];
    for (const p of normalizedPaths) {
      if (seen.has(p)) duplicates.push(p);
      seen.add(p);
    }
    expect(duplicates, "Duplicate generated file paths detected").toEqual([]);
  }

  const expectBundlerImports =
    config.projectType === "nextServer" || config.projectType === "electronNode";

  for (const f of files) {
    const filePath = path.posix.normalize(f.path);
    expect(typeof f.file, `File content for ${filePath} must be a string`).toBe("string");

    // 2. Valid JSON for package.json
    if (filePath === "/package.json") {
      let parsed: Record<string, unknown> | undefined;
      expect(() => {
        parsed = JSON.parse(f.file) as Record<string, unknown>;
      }, `Invalid JSON in ${filePath}`).not.toThrow();
      expect(parsed?.name).toBe(config.jsonProjectName);
      expect(f.file).not.toContain("undefined");
    }

    // 3. TypeScript files: syntax, duplicate imports, relative import resolution
    if (filePath.endsWith(".ts")) {
      assertValidTypeScriptSyntax(f.file, `TypeScript syntax error in ${filePath}`);

      // Detect exact duplicate top-level import statements
      const importLines = f.file
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => /^import\s/.test(line) && !line.endsWith("{"));
      expect(
        new Set(importLines).size,
        `Duplicate import statement in ${filePath}`
      ).toBe(importLines.length);

      // Verify all relative static imports & re-exports resolve to an existing file
      const relImportRegex = /\bfrom\s+['"](\.\.?\/[^'"]+)['"]/g;
      let match: RegExpExecArray | null;
      while ((match = relImportRegex.exec(f.file)) !== null) {
        const rawSpec = match[1];

        if (expectBundlerImports) {
          expect(
            rawSpec.endsWith(".js"),
            `Expected bundler-style import (no .js) for "${rawSpec}" in ${filePath}`
          ).toBe(false);
        }

        const specNoExt = rawSpec.replace(/\.js$/, "");
        const resolved = path.posix.normalize(
          path.posix.join(path.posix.dirname(filePath), specNoExt)
        );

        if (isRuntimeGeneratedImport(resolved, config)) {
          continue;
        }

        const candidates = [`${resolved}.ts`, `${resolved}/index.ts`];
        expect(
          candidates.some((c) => pathSet.has(c)),
          `Broken relative import "${rawSpec}" in ${filePath} (expected one of: ${candidates.join(", ")})`
        ).toBe(true);
      }
    }
  }
}

export function findFile(files: FileConstructor[], targetPath: string): FileConstructor {
  const normalizedTarget = path.posix.normalize(targetPath);
  const found = files.find((f) => path.posix.normalize(f.path) === normalizedTarget);
  expect(found, `Expected generated file "${normalizedTarget}" to exist`).toBeDefined();
  return found!;
}
