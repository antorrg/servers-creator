export const drizzleDepSnippet = {
  deps: `"drizzle-kit": "^0.31.11",
    "drizzle-orm": "^0.45.3",
    "pg": "^8.17.2",`,
  devDeps: `"@types/pg": "^8.23.1",`
}
/**
 * // conditional use for auth with whitelist
 */
export const drizzleTestFnSnippet = {
  arr: `db.Log,
        db.User,`,
  arrSession: `db.Log,
        db.User,
        db.Session`,
  code: `$const records = await model.findAll()`
}
