import { ProjectConfig } from '../../../types.js'
import * as exHand from '../../servers/express/snippets/expressErrorHandler.snippet.js'
import * as fastHand from '../../servers/fastify/snippets/fastifyErrorHandler.snippet.js'
import * as nextHand from '../../servers/next/snippets/nextErrorHandler.snippet.js'
import * as electronHand from '../../servers/electron/snippets/electronErrorHandler.snippet.js'


export function getErrorHandlerSnippets(options:ProjectConfig){
   switch(options.selectedServer){
    case 'express':
      return {
        error:exHand.expressErrorHandlerSnippet,
        errorTest: exHand.expressErrorHandlerTestSnippet,
        exports: exHand.expressErrorExportsSnippet
      }
    case 'fastify':
      return {
        error:fastHand.fastifyErrorHandlerSnippet,
        errorTest:fastHand.fastifyErrorHandlerTestSnippet,
        exports: fastHand.fastifyErrorExportsSnippet
      }
    case 'nextjs':
      return {
        error: nextHand.nextErrorHandlerSnippet,
        errorTest: nextHand.nextErrorHandlerTestSnippet,
        exports: nextHand.nextErrorExportsSnippet
      }
    case 'electron':
      return {
        error: electronHand.electronErrorHandlerSnippet,
        errorTest: electronHand.electronErrorHandlerTestSnippet,
        exports: electronHand.electronErrorExportsSnippet
      }
    default: 
      throw new Error(`This framework ${options.selectedServer} is not implemented yet`)
  }
}
