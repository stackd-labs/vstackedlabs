// Writes docs/unstuck-discord-post.md from lead-magnets/unstuck/kit.ts (and WEEKLY_LIVE in its
// config). Run with `npm run discord:unstuck` after any change to the kit. `npm run test:resources`
// fails if the committed file is out of date.
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WEEKLY_LIVE } from '../lead-magnets/unstuck/config'
import { discordDoc, discordMessages } from '../lead-magnets/unstuck/discord'

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'unstuck-discord-post.md')
writeFileSync(out, discordDoc(WEEKLY_LIVE))
const sizes = discordMessages(WEEKLY_LIVE).map((m) => m.length)
console.log(`Wrote ${path.relative(process.cwd(), out)}: ${sizes.length} messages (${sizes.join(', ')} characters)`)
