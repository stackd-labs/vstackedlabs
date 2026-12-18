import {
  BAD_EXAMPLE,
  GOOD_EXAMPLE,
  HELP_HEADING,
  HELP_INTRO,
  HELP_TEMPLATE,
  KIT_TITLE,
  NEVER_HEADING,
  NEVER_INTRO,
  NEVER_OUTRO,
  NEVER_PASTE,
  NEXT_HEADING,
  nextItems,
  PROMPTS,
  PROMPTS_HEADING,
  promptNo,
  ROUTINE,
  ROUTINE_HEADING,
  type WeeklyLive,
} from './kit'

/**
 * The kit as Discord messages for #resources, built from kit.ts. Discord allows 2,000 characters a
 * message; we stay under LIMIT so there's room for an edit. Prompts and the template go in code
 * blocks, which Discord gives a copy button. `npm run discord:unstuck` writes
 * docs/unstuck-discord-post.md from this.
 */

export const LIMIT = 1900

const code = (text: string) => '```\n' + text + '\n```'

/** The kit as blocks that are never split across two messages. */
function blocks(live: WeeklyLive | null): string[] {
  return [
    [`# ${KIT_TITLE}`, '12 copy-paste prompts and a 5-step routine for when your AI tool fixes one bug and causes two more.'].join('\n'),
    [`## ${ROUTINE_HEADING}`, ...ROUTINE.map((s) => `${s.n}. **${s.title}** ${s.body}`)].join('\n'),
    `## ${PROMPTS_HEADING}`,
    ...PROMPTS.map((p) => [`**${promptNo(p.n)} / ${p.name}**`, `When to use it: ${p.when}`, code(p.text)].join('\n')),
    [`## ${HELP_HEADING}`, HELP_INTRO, code(HELP_TEMPLATE)].join('\n'),
    [`**${GOOD_EXAMPLE.label}**`, `> ${GOOD_EXAMPLE.text}`, '', `**${BAD_EXAMPLE.label}**`, `> ${BAD_EXAMPLE.text}`].join('\n'),
    [`## ${NEVER_HEADING}`, NEVER_INTRO, ...NEVER_PASTE.map((n) => `- ${n}`), NEVER_OUTRO].join('\n'),
    [`## ${NEXT_HEADING}`, ...nextItems(live).map((n) => `- **${n.label}:** ${n.body}`)].join('\n'),
  ]
}

/** Packs the blocks into as few messages as fit under LIMIT, each starting with "(n/total)". */
export function discordMessages(live: WeeklyLive | null): string[] {
  const parts: string[][] = [[]]
  const size = (b: string[]) => b.join('\n\n').length
  // Room for the "-# Unstuck Kit · 10/10" line at the top of each message.
  const room = LIMIT - 40
  for (const b of blocks(live)) {
    const cur = parts[parts.length - 1]
    if (cur.length && size([...cur, b]) > room) parts.push([b])
    else cur.push(b)
  }
  // A section heading never ends a message on its own: move it down to the block it introduces.
  for (let i = 0; i < parts.length - 1; i++) {
    const last = parts[i][parts[i].length - 1]
    if (/^## [^\n]+$/.test(last) && parts[i].length > 1) parts[i + 1].unshift(parts[i].pop()!)
  }
  return parts.map((p, i) => `-# ${KIT_TITLE} · ${i + 1}/${parts.length}\n` + p.join('\n\n'))
}

/** docs/unstuck-discord-post.md */
export function discordDoc(live: WeeklyLive | null): string {
  const msgs = discordMessages(live)
  return [
    '# The Unstuck Kit: Discord post for #resources',
    '',
    '<!-- Generated from lead-magnets/unstuck/kit.ts by `npm run discord:unstuck`. Do not edit by hand: edit kit.ts and run the script. -->',
    '',
    `Post these ${msgs.length} messages in #resources, in order, then pin the first one. Copy each message from inside its box (everything between the \`~~~~\` lines) and paste it into Discord as one message. Every message is under 2,000 characters.`,
    '',
    live
      ? `The weekly live is set (${live.day} at ${live.time}), so the last message mentions it.`
      : 'The weekly live day and time are not set yet, so the last message does not mention it. Once WEEKLY_LIVE is set in lead-magnets/unstuck/config.ts, run `npm run discord:unstuck` and edit the last message in Discord to match.',
    '',
    ...msgs.flatMap((m, i) => [`## Message ${i + 1} of ${msgs.length} (${m.length} characters)`, '', '~~~~markdown', m, '~~~~', '']),
  ].join('\n')
}
