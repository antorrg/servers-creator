import type { ServerFramework, AppOrm, SelectedAuth, Db } from './types.js'

export type Value = {framework:ServerFramework, persistence:AppOrm, typeDb: Db}
export type OptionServer = {name: string, value: Value}
export type OptionAuth = {name:string, value:SelectedAuth }

export const optionServer:OptionServer[] = [
      { name: "Express ts without db (standalone)", value: {framework:"express",persistence: "none", typeDb: 'postgresql'} },
      { name: "Express ts with sequelize (postgres)", value: {framework:"express",persistence:"sequelize", typeDb: 'postgresql'} },
      { name: "Express ts with prisma (postgres)", value: {framework:"express",persistence:"prisma", typeDb: 'postgresql'} },
      { name: "Express ts with drizzle (postgres)", value: {framework:"express",persistence:"drizzle", typeDb: 'postgresql'} },
      { name: "Fastify ts without db (standalone)", value: {framework:"fastify",persistence:"none", typeDb: 'postgresql'} },
      { name: "Fastify ts with sequelize (postgres)", value: {framework:"fastify",persistence:"sequelize", typeDb: 'postgresql'} },
      { name: "Fastify ts with prisma (postgres)", value: {framework:"fastify",persistence:"prisma", typeDb: 'postgresql'} },
      { name: "Fastify ts with drizzle (postgres)", value: {framework:"fastify",persistence:"drizzle", typeDb: 'postgresql'} },
    ]
    export const optionAuth: OptionAuth[] = [
      { name: "None", value: "auth-null" },
      { name: "Session-based authentication", value: "auth-session" },
    ]
    export const optionNextServer:OptionServer[] = [
      //{ name: "Server without db (standalone)", value:{framework:"nextjs", persistence: "none", typeDb: 'none'} },
      { name: "Server with sequelize (postgres)", value: {framework:"nextjs", persistence:"sequelize", typeDb: 'postgresql'}},
      { name: "Server with prisma (postgres)", value: {framework:"nextjs", persistence: "prisma", typeDb: 'postgresql'}},
      { name: "Server with drizzle (postgres)", value: {framework:"nextjs", persistence: "drizzle", typeDb: 'postgresql'}}
    ]
       export const optionElectronServer:OptionServer[] = [
      { name: "Server with sequelize (sqlite)", value: {framework:"electron", persistence:"sequelize", typeDb: 'sqlite'}},
      { name: "Server with prisma (better-sqlite3)", value: {framework:"electron", persistence: "prisma", typeDb: 'sqlite'}},
      { name: "Server with better-sqlite3 (sinchronous)", value: {framework:"electron", persistence: "drizzle", typeDb: 'sqlite'}}
    ]