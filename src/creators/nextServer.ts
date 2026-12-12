import {type  FileConstructor, type ProjectConfig,  type CreatorOptions, type SuccessStep } from "../types.js";
import { prepareProjectDirectory, logSuccessMessage, createProjectFile } from "./common.js";
import { normalizeNextFile } from "./normalizeBundlerImports.js";
import { Colors, promptListObject } from "../cli/cliNative.js";
import { optionNextServer, type Value } from "../options.js";
import * as temp from '../templates/index.templates.js'


export async function createNextServer(options: CreatorOptions): Promise<void> {
  const dbConfig = await promptListObject<Value>(
        "Select database setup",
        optionNextServer
  )
  console.log(`\n${Colors.cyan}🚀 Starting Next.js Server creation for '${options.projectName}'...${Colors.reset}`);
  
 const projectPath = await prepareProjectDirectory(options);
 const finalOptions = {
  ...options,
  selectedServer: dbConfig.framework,
  selectedOrm: dbConfig.persistence,
  selectedDb: dbConfig.typeDb,
  selectedAuth: 'auth-null',
  swaggerOption: false
 } satisfies ProjectConfig
  // Specific Next.js creator functions will be invoked here
  console.log(`[creator:nextServer] Running file creators for Next.js Server...`);
  let serverFilesOrm: FileConstructor[]| []
  switch (finalOptions.selectedOrm) {
    case 'none':
      serverFilesOrm = []
      break
  
    case 'prisma':
      serverFilesOrm = temp.prismaBase(finalOptions)
      break
  
    case 'sequelize':
      serverFilesOrm = temp.sequelizeBase(finalOptions)
      break
  
    case 'drizzle':
      serverFilesOrm = temp.drizzleBase(finalOptions)
      break
    
    default:
      throw new Error(`Not supportted ORM: ${finalOptions.selectedOrm}`)
  }
  
  const serverFilesServer = temp.nextBaseServer(finalOptions)
  const serverFilesLogger = temp.loggerTs(finalOptions)
  const serverFilesErrors = temp.errorsTemplate(finalOptions)
  const serverFilesApp = temp.baseApp(finalOptions)

  
  const bases = [
    ...serverFilesOrm,
    ...serverFilesServer,
    ...serverFilesLogger,
    ...serverFilesErrors,
    ...serverFilesApp,
  ].flat(1)
  
  // Parallelize file creation (normalize relative .js imports for Next.js bundler/Turbopack)
  await Promise.all(
    bases.map(server => 
      createProjectFile(
        projectPath,
        server.path,
        normalizeNextFile(server.path, server.file)
      )
    )
  )
  
const serverSteps: SuccessStep[] = [
  { text: `cd "${projectPath}"` },
  { text: "Read the instructions in README.md carefully." }
];

serverSteps.push({ text: "Happy coding!" });

  logSuccessMessage(options.projectName, "Next.js Server", serverSteps);
  process.exit(0)
}
