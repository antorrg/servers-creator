import { describe, it, expect } from "vitest";
import { optionServer, optionAuth, optionNextServer } from "../src/options.js";
import type { ProjectConfig } from "../src/types.js";
import {
  generateProjectFiles,
  assertGeneratedProjectHealthy,
  findFile,
} from "./helpers/projectAudit.help.js";

interface TestCase {
  label: string;
  config: ProjectConfig;
}

const webServerCases: TestCase[] = [];
for (const serverOpt of optionServer) {
  for (const authOpt of optionAuth) {
    if (serverOpt.value.persistence === "none" && authOpt.value === "auth-session") {
      continue;
    }
    webServerCases.push({
      label: `${serverOpt.value.framework} | ${serverOpt.value.persistence} | ${authOpt.value}`,
      config: {
        projectType: "webServer",
        projectName: "test-web-server",
        jsonProjectName: "test-web-server",
        sourceFolderName: "src",
        targetDir: "/tmp",
        selectedServer: serverOpt.value.framework,
        selectedOrm: serverOpt.value.persistence,
        selectedDb: serverOpt.value.typeDb,
        selectedAuth: authOpt.value,
        swaggerOption: false,
      },
    });
  }
}

const nextServerCases: TestCase[] = optionNextServer.map((opt) => ({
  label: `${opt.value.framework} | ${opt.value.persistence} | ${opt.value.typeDb}`,
  config: {
    projectType: "nextServer",
    projectName: "next-backend-sandbox",
    jsonProjectName: "next-backend-sandbox",
    sourceFolderName: "api",
    targetDir: "/tmp",
    selectedServer: opt.value.framework,
    selectedOrm: opt.value.persistence,
    selectedDb: opt.value.typeDb,
    selectedAuth: "auth-null",
    swaggerOption: false,
  },
}));

const electronCases: TestCase[] = [
  {
    label: "electron | sequelize | sqlite",
    config: {
      projectType: "electronNode",
      projectName: "electron-backend-sandbox",
      jsonProjectName: "electron-backend-sandbox",
      sourceFolderName: "api",
      targetDir: "/tmp",
      selectedServer: "electron",
      selectedOrm: "sequelize",
      selectedDb: "sqlite",
      selectedAuth: "auth-null",
      swaggerOption: false,
    },
  },
];

describe("Generated Projects Matrix — Web Servers (Express & Fastify)", () => {
  describe.each(webServerCases)("$label", ({ config }) => {
    const files = generateProjectFiles(config);

    it("passes JSON, TypeScript syntax, duplicate-import, and relative-import checks", () => {
      assertGeneratedProjectHealthy(files, config);
    });

    it("matches expected framework, ORM, and auth invariants", () => {
      const pkg = JSON.parse(findFile(files, "/package.json").file);
      const readme = findFile(files, "/README.md").file;

      expect(readme).not.toContain("undefined");

      if (config.selectedServer === "express") {
        expect(pkg.dependencies.express).toBeDefined();
        expect(pkg.dependencies.fastify).toBeUndefined();
      } else {
        expect(pkg.dependencies.fastify).toBeDefined();
        expect(pkg.dependencies.express).toBeUndefined();
      }

      if (config.selectedOrm === "none") {
        expect(files.some((f) => f.path.endsWith("/configs/database.ts"))).toBe(false);
        expect(pkg.dependencies.pg).toBeUndefined();
      } else {
        expect(files.some((f) => f.path === "/src/configs/database.ts")).toBe(true);
        expect(pkg.dependencies.pg).toBeDefined();
      }

      if (config.selectedAuth === "auth-session") {
        expect(files.some((f) => f.path.includes("authGuide.md"))).toBe(true);
      } else {
        expect(files.some((f) => f.path.includes("authGuide.md"))).toBe(false);
      }
    });
  });
});

describe("Generated Projects Matrix — Next.js Server Modules", () => {
  describe.each(nextServerCases)("$label", ({ config }) => {
    const files = generateProjectFiles(config);

    it("passes JSON, TypeScript syntax, duplicate-import, and bundler-import checks", () => {
      assertGeneratedProjectHealthy(files, config);
    });

    it("includes Next.js Server Actions, integration README, and ORM config", () => {
      const readme = findFile(files, "/README.md").file;
      expect(readme).not.toContain("undefined");
      expect(readme).toContain("Next.js Server Module");

      expect(files.some((f) => f.path === "/api/actions/user.actions.ts")).toBe(true);
      expect(files.some((f) => f.path === "/api/actions/log.actions.ts")).toBe(true);

      if (config.selectedOrm === "prisma") {
        expect(files.some((f) => f.path === "/prisma/schema.prisma")).toBe(true);
        expect(files.some((f) => f.path === "/prisma.config.ts")).toBe(true);
      }
      if (config.selectedOrm === "drizzle") {
        const drizzleCfg = findFile(files, "/drizzle.config.ts").file;
        expect(drizzleCfg).toContain("./api/schemas/index.schemas.ts");
      }
    });
  });
});

describe("Generated Projects Matrix — Electron Backends", () => {
  describe.each(electronCases)("$label", ({ config }) => {
    const files = generateProjectFiles(config);

    it("passes JSON, TypeScript syntax, duplicate-import, and bundler-import checks", () => {
      assertGeneratedProjectHealthy(files, config);
    });

    it("includes IPC entrypoint, local avatar asset, and SQLite configuration without .env files", () => {
      expect(files.some((f) => f.path === "/api/index.server.ts")).toBe(true);
      expect(files.some((f) => f.path === "/api/ipc/ipc.types.ts")).toBe(true);
      expect(files.some((f) => f.path === "/public/images/default-user.svg")).toBe(true);
      expect(files.some((f) => f.path === "/.env.test")).toBe(false);

      const pkg = JSON.parse(findFile(files, "/package.json").file);
      expect(pkg.dependencies.sqlite3).toBeDefined();
      expect(pkg.dependencies.pg).toBeUndefined();
    });
  });
});
