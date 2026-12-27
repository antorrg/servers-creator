import { describe, it, expect } from "vitest";
import {
  stripRelativeJsExtensions,
  normalizeNextFile,
} from "../src/creators/normalizeBundlerImports.js";

describe("normalizeBundlerImports", () => {
  it("strips .js from relative static imports and exports", () => {
    const input = [
      `import { withErrorHandler } from '../configs/errors.js'`,
      `import type { IUser } from './User.interfaces.js'`,
      `export { responder } from './utils/responder.js'`,
      `import './setup.js'`,
    ].join("\n");

    const output = stripRelativeJsExtensions(input);

    expect(output).toBe(
      [
        `import { withErrorHandler } from '../configs/errors'`,
        `import type { IUser } from './User.interfaces'`,
        `export { responder } from './utils/responder'`,
        `import './setup'`,
      ].join("\n")
    );
  });

  it("strips .js from relative dynamic imports and vi.mock calls", () => {
    const input = [
      `vi.mock('../../configs/logger.js', () => ({ default: {} }))`,
      `const freshEh = await import('./errorHandlers.js')`,
      `const freshLogger = (await import('../logger.js')).default`,
    ].join("\n");

    const output = stripRelativeJsExtensions(input);

    expect(output).toBe(
      [
        `vi.mock('../../configs/logger', () => ({ default: {} }))`,
        `const freshEh = await import('./errorHandlers')`,
        `const freshLogger = (await import('../logger')).default`,
      ].join("\n")
    );
  });

  it("preserves external packages, node builtins, and plain strings", () => {
    const input = [
      `import { defineConfig } from 'vitest/config'`,
      `import { loadEnvFile } from 'node:process'`,
      `import foo from 'some-pkg/index.js'`,
      `const note = "See ./configs/errors.js for details"`,
    ].join("\n");

    expect(stripRelativeJsExtensions(input)).toBe(input);
  });

  it("only transforms TypeScript files via normalizeNextFile", () => {
    const sample = `import x from './file.js'`;
    expect(normalizeNextFile("/api/index.ts", sample)).toBe(`import x from './file'`);
    expect(normalizeNextFile("/README.md", sample)).toBe(sample);
    expect(normalizeNextFile("/package.json", sample)).toBe(sample);
  });
});
