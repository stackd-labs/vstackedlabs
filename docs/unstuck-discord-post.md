# The Unstuck Kit: Discord post for #resources

<!-- Generated from lead-magnets/unstuck/kit.ts by `npm run discord:unstuck`. Do not edit by hand: edit kit.ts and run the script. -->

Post these 3 messages in #resources, in order, then pin the first one. Copy each message from inside its box (everything between the `~~~~` lines) and paste it into Discord as one message. Every message is under 2,000 characters.

The weekly live day and time are not set yet, so the last message does not mention it. Once WEEKLY_LIVE is set in lead-magnets/unstuck/config.ts, run `npm run discord:unstuck` and edit the last message in Discord to match.

## Message 1 of 3 (1772 characters)

~~~~markdown
-# The Unstuck Kit · 1/3
# The Unstuck Kit
12 copy-paste prompts and a 5-step routine for when your AI tool fixes one bug and causes two more.

## Before you prompt again: the 5-step routine
1. **Stop.** Don't send another "fix it" prompt yet. Each one changes more code.
2. **Read the error.** The whole message, especially the first line and the file name. It usually says where the problem is.
3. **Find what changed.** What did you or your AI change since it last worked? That's usually where the bug is.
4. **Make a save point.** Commit your code in Git (or duplicate the project) so you can always get back to this moment.
5. **Change one thing at a time.** One fix, then test. If it breaks, undo and try the next idea.

## The 12 prompts

**01 / Explain the error**
When to use it: any time you see an error you don't understand.
```
Explain this error in plain words: what it means, which file and line it comes from, and the most likely cause. Don't change any code yet.

[paste the full error here]
```

**02 / What changed?**
When to use it: something worked before and doesn't now.
```
This feature was working before and now it isn't. List every change made since it last worked, file by file, and tell me which change most likely broke it. Don't change any code yet.
```

**03 / Plan before editing**
When to use it: before any fix bigger than one line.
```
Before you edit anything, show me your plan: which files you'll change, what you'll change in each, and why. Wait for my OK before making changes.
```

**04 / The smallest fix**
When to use it: your AI keeps rewriting more than it should.
```
Make the smallest change that fixes only this problem. Don't refactor, rename or reformat anything else. When you're done, list exactly what you changed.
```
~~~~

## Message 2 of 3 (1877 characters)

~~~~markdown
-# The Unstuck Kit · 2/3
**05 / What could this break?**
When to use it: before you accept a fix.
```
Before we keep this fix, list everything else in the app that uses the code you changed, and what could break because of it.
```

**06 / Find every place**
When to use it: you fixed something, but it's still broken somewhere else.
```
Find every place in the project where [feature or function name] is defined, called or changed. List the files and lines. Don't change any code yet.
```

**07 / Explain this file**
When to use it: you need to understand code you didn't write yourself.
```
Explain this file like I'm new to it: what it does, how it connects to the rest of the app, and anything in it that looks risky or unfinished. Don't change any code yet.
```

**08 / Undo and try again**
When to use it: the last fix made things worse.
```
Undo your last change so the code is back to how it was before it. Then suggest a different approach to the original problem, and explain it before making any changes.
```

**09 / Prove the bug first**
When to use it: a bug keeps coming back.
```
Write a small test that shows this bug happening. Run it and confirm it fails. Then fix the bug and run the test again to show it passes.
```

**10 / Make a save point**
When to use it: before any big change, and any time things are working.
```
Help me make a save point in Git before we start: check what's changed, commit it with a clear message, and tell me the command to get back to this point if something goes wrong. If my tool has its own version history, show me how to use that instead.
```

**11 / Check the logs**
When to use it: something fails with no clear error on screen.
```
Help me find the logs for this problem (browser console, server logs or my host's logs). Tell me where to look, what to copy, then explain what the logs say. Don't change any code yet.
```
~~~~

## Message 3 of 3 (1578 characters)

~~~~markdown
-# The Unstuck Kit · 3/3
**12 / Security second look**
When to use it: before you launch, and after any big change. (From the Before You Launch checklist.)
```
Review this project for security problems: secret keys in frontend code or Git history, database tables anyone can read or change, API routes that don't check who's logged in, and payment webhooks that don't verify the signature. List what you find with file names. Don't change any code yet.
```

## How to ask for help (so you get an answer)
Post in #help-desk with these four things:
```
What I'm building: [one line]
Tool: [Claude Code / Cursor / Lovable / Bolt / other]
What I tried: [the prompts or fixes you tried]
The exact error: [paste it, or a screenshot with keys blurred]
```

**A question that gets an answer:**
> Building a booking app in Lovable with Supabase. After I added login, saving a new booking fails for every user. I tried prompts 01 and 02, and the AI says a row-level security policy is blocking the insert. Error: `new row violates row-level security policy for table "bookings"`. How should the policy look?

**A question that's hard to answer:**
> my app is broken help

## Never paste these anywhere
Not in Discord, not in a public chat, not in a screenshot:
- API keys and secret keys
- Passwords
- Your `.env` file
- Customer data (names, emails, addresses, payments)
Blur them in screenshots before you post.

## Where to go next
- **#help-desk:** Ask your question with the template above. No question is too basic.
- **#show-your-build:** Share what you're making and get feedback.
~~~~
