import fs from "fs/promises";
import path from "path";
import { Colors } from "../cli/cliNative.js";
import type { CreatorOptions, SuccessStep, FileConstructor, ProjectConfig } from "../types.js";
import * as temp from '../templates/index.templates.js'


/**
 * Ensures creation of the project directory at the target path
 */
export async function prepareProjectDirectory(options: CreatorOptions): Promise<string> {
  const projectPath = path.resolve(options.targetDir, options.projectName);
  await fs.mkdir(projectPath, { recursive: true });

  console.log(`${Colors.dim}Target directory:${Colors.reset} ${projectPath}`);
  return projectPath;
}

/**
 * Writes a file inside the project directory
 */
export async function createProjectFile(
  projectPath: string,
  relativePath: string,
  content: string
): Promise<void> {
  const fullPath = path.join(projectPath, relativePath);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, content, "utf-8");
  //console.log(`  ${Colors.green}+${Colors.reset} Created: ${relativePath}`);
}


export function logSuccessMessage(projectName: string, category: string, nextSteps: readonly SuccessStep[]): void {
 // const steps = nextSteps.map(n => {console.log(n)})
  console.log(`\n${Colors.green}${Colors.bold}Project '${projectName}' (${category}) created successfully!${Colors.reset}`);
  console.log(`\nNext steps:`);
   for (const { text, color = Colors.cyan } of nextSteps) {
    console.log(`  ${color}${text}${Colors.reset}`);
  }

  console.log();

}
/**
 * Resolves the persistence/ORM template files for the selected `selectedOrm`.
 *
 * Centralized here so every project creator (`createWebServer`, `createNextServer`,
 * `createElectronNode`) and test helper shares a single source of truth instead of
 * duplicating the ORM switch. When adding a new persistence option to `AppOrm`:
 * 1. Register its template generator in `src/templates/index.templates.ts`.
 * 2. Add a matching `case` here (database dialect differences such as PostgreSQL vs.
 *    SQLite are handled internally by each ORM's `dbSelector` / `dialects/`).
 */
export const serverByOrmSelector = (finalOptions: ProjectConfig): FileConstructor[] => {
  switch (finalOptions.selectedOrm) {
    case 'none':
      return []

    case 'prisma':
      return temp.prismaBase(finalOptions)

    case 'sequelize':
      return temp.sequelizeBase(finalOptions)

    case 'drizzle':
      return temp.drizzleBase(finalOptions)

    default:
      throw new Error(`Unsupported ORM: ${finalOptions.selectedOrm}`)
  }
}
