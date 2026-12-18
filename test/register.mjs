// Lets `node --test` load this app's TypeScript as-is (Node 24 strips the types itself): resolves
// the "@/..." alias and extensionless imports the way the Next build does. No dependencies.
import { existsSync, statSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const EXTS = ['.ts', '.tsx', '/index.ts']

function probe(file) {
  if (existsSync(file) && statSync(file).isFile()) return file
  for (const ext of EXTS) if (existsSync(file + ext)) return file + ext
  return null
}

registerHooks({
  resolve(specifier, context, next) {
    let target = null
    if (specifier.startsWith('@/')) target = probe(path.join(ROOT, specifier.slice(2)))
    else if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      context.parentURL?.startsWith('file:') &&
      !context.parentURL.includes('/node_modules/')
    )
      target = probe(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier))
    if (target) return next(pathToFileURL(target).href, context)
    return next(specifier, context)
  },
})
