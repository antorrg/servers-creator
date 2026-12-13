import { type ProjectConfig, type CreatorOptions, type SuccessStep } from "../types.js";
import { prepareProjectDirectory, logSuccessMessage, createProjectFile, serverByOrmSelector } from "./common.js";
import { normalizeNextFile } from "./normalizeBundlerImports.js";
import { Colors, promptListObject } from "../cli/cliNative.js";
import { optionElectronServer, type Value } from "../options.js";
import * as temp from '../templates/index.templates.js'

export async function createElectronNode(options: CreatorOptions): Promise<void> {
  const dbConfig = await promptListObject<Value>(
    "Select database setup",
    optionElectronServer
  )
  console.log(`\n${Colors.cyan}🚀 Starting Node Backend (Electron) creation for '${options.projectName}'...${Colors.reset}`);
  const projectPath = await prepareProjectDirectory(options);
  
  // Specific Node Backend (Electron) creator functions will be invoked here
  console.log(`[creator:electronNode] Running file creators for Node Backend (Electron)...`);
  const finalOptions = {
    ...options,
    selectedServer: dbConfig.framework,
    selectedDb: dbConfig.typeDb,
    selectedOrm: dbConfig.persistence,
    selectedAuth: 'auth-null',
    swaggerOption: false
  } satisfies ProjectConfig
  
  const serverFilesOrm = serverByOrmSelector(finalOptions)
  
  const serverFilesServer = temp.electronBaseServer(finalOptions)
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
  logSuccessMessage(options.projectName, "Node Backend (Electron)", serverSteps);
   process.exit(0)
}
