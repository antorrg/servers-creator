import {type  FileConstructor, type ProjectConfig, type SelectedAuth, type CreatorOptions, type SuccessStep } from "../types.js";
import { prepareProjectDirectory, logSuccessMessage, createProjectFile } from "./common.js";
import { Colors, promptInput, promptList, promptListObject } from "../cli/cliNative.js";
import { optionServer, optionAuth, type Value } from "../options.js";
import * as temp from '../templates/index.templates.js'


export async function createWebServer(options: CreatorOptions): Promise<void> {
  
  let selected ='auth-null' as SelectedAuth
  const serverConfig = await promptListObject<Value>(
    "Select framework and database setup",
    optionServer
  );
  if(serverConfig.persistence !== 'none'){
  selected = await promptList<SelectedAuth>(
    "Select authentication type",
    optionAuth
  );
  }
  console.log(`\n${Colors.cyan}🚀 Starting Web Server creation for '${options.projectName}'...${Colors.reset}`);
  console.time('constructor execution ')
  const projectPath = await prepareProjectDirectory(options);


  const finalOptions = {
    ...options,
    selectedServer: serverConfig.framework,
    selectedOrm: serverConfig.persistence,
    selectedDb: serverConfig.typeDb,
    selectedAuth: selected,
    swaggerOption: false
  } satisfies ProjectConfig
  // Specific Web Server creator functions will be invoked here
  console.log(`[creator:webServer] Running file creators for Web Server...`);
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

const serverFilesServer = temp.baseServer(finalOptions)
const serverFilesLogger = temp.loggerTs(finalOptions)
const serverFilesErrors = temp.errorsTemplate(finalOptions)
const serverFilesApp = temp.baseApp(finalOptions)
const readme = temp.readmeGenerator(finalOptions)

const bases = [
  ...serverFilesOrm,
  ...serverFilesServer,
  ...serverFilesLogger,
  ...serverFilesErrors,
  ...serverFilesApp,
  ...readme
].flat(1)

// Parallelize file creation
await Promise.all(
  bases.map(server => 
    createProjectFile(projectPath, server.path, server.file)
  )
)
console.timeEnd('constructor execution ')
const serverSteps: SuccessStep[] = [
  { text: `cd "${projectPath}"` },
  { text: "npm install" }
];

if (finalOptions.selectedOrm !== "none") {
  serverSteps.push({
    text: "configure environment variables for the database",
    color: Colors.cyan
  });
}

serverSteps.push({ text: "npm run dev" });

logSuccessMessage(options.projectName, "Web Server", serverSteps);
process.exit(0)

}
