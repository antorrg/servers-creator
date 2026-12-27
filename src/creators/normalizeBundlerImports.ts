const RELATIVE_JS_FROM_RE = /(\bfrom\s+['"])(\.\.?\/[^'"]+?)\.js(['"])/g
const RELATIVE_JS_SIDE_EFFECT_RE = /(\bimport\s+['"])(\.\.?\/[^'"]+?)\.js(['"])/g
const RELATIVE_JS_CALL_RE = /(\b(?:import|vi\.(?:mock|doMock|importActual))\s*\(\s*['"])(\.\.?\/[^'"]+?)\.js(['"])/g

/**
 * Strips trailing `.js` extensions from relative module specifiers (`./...`, `../...`)
 * in import/export statements, dynamic `import()`, and Vitest mock calls.
 *
 * Next.js projects use `moduleResolution: "bundler"` with Turbopack, which does not
 * rewrite `.js` specifiers to `.ts` files when `"type": "module"` is not set.
 */
export function stripRelativeJsExtensions(content: string): string {
  return content
    .replace(RELATIVE_JS_FROM_RE, '$1$2$3')
    .replace(RELATIVE_JS_SIDE_EFFECT_RE, '$1$2$3')
    .replace(RELATIVE_JS_CALL_RE, '$1$2$3')
}

export function normalizeNextFile(filePath: string, content: string): string {
  if (!/\.(?:ts|tsx|mts)$/.test(filePath)) {
    return content
  }
  return stripRelativeJsExtensions(content)
}
