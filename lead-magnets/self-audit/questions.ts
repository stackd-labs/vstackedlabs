/**
 * The 8-Check Self-Audit: 8 areas, 24 questions. Copy as approved. Used by the quiz page (browser),
 * the scoring function (browser and server) and the report email, so the wording only lives here.
 *
 * Plain data with no imports, so both the browser and the server (and `node --test`) can load it.
 *
 * Inline markup in hints and fixes: `code`. The email renderer understands it; the page shows it
 * as code too.
 */

export const AREAS = ['security', 'database', 'auth', 'payments', 'apis', 'deploys', 'performance', 'cost'] as const
export type AreaId = (typeof AREAS)[number]

export const AREA_NAMES: Record<AreaId, string> = {
  security: 'Security',
  database: 'Database',
  auth: 'Auth',
  payments: 'Payments',
  apis: 'APIs',
  deploys: 'Deploys',
  performance: 'Performance',
  cost: 'Cost',
}

/** critical = Fix before launch (red when missed). soon = Fix soon (yellow when missed). */
export type Severity = 'critical' | 'soon'

export interface Question {
  /** Stored in the database (answers jsonb). Never change one once live. */
  id: string
  area: AreaId
  text: string
  hint: string
  fix: string
  severity: Severity
}

/** The Payments step starts with this. No = Payments is Not applicable and its questions are skipped. */
export const PAYMENTS_GATE = { id: 'takes_payments', text: 'Does your app take payments?' } as const

export const QUESTIONS: readonly Question[] = [
  // 01 / SECURITY
  {
    id: 'q01',
    area: 'security',
    severity: 'critical',
    text: 'Are all your secret keys kept out of your frontend code?',
    hint: 'Think Stripe `sk_` keys, the Supabase `service_role` key, OpenAI or Anthropic keys.',
    fix: 'Search your project for `sk_`, `service_role`, `secret` and `API_KEY`. Anything named with `NEXT_PUBLIC_`, `VITE_`, `REACT_APP_` or `EXPO_PUBLIC_` is sent to the browser, where anyone can read it. Move those calls into a server route or function and keep the key there.',
  },
  {
    id: 'q02',
    area: 'security',
    severity: 'critical',
    text: 'Has your .env file always stayed out of GitHub?',
    hint: "Including old commits, not just today's code.",
    fix: 'Check that `.gitignore` includes `.env`, then run `git log --all -- .env`. Any result means it was committed at some point, and every key in it should be treated as exposed.',
  },
  {
    id: 'q03',
    area: 'security',
    severity: 'critical',
    text: 'Have you replaced every key that was ever exposed?',
    hint: 'In code, a public repo, a screenshot or a shared chat.',
    fix: "Removing a leaked key from your code doesn't make it safe. For each one, create a new key, update it in your host's environment variables, redeploy, then delete the old key.",
  },
  // 02 / DATABASE
  {
    id: 'q04',
    area: 'database',
    severity: 'critical',
    text: 'Is row-level security (RLS) on for every table?',
    hint: "Supabase: Advisors, then Security Advisor. Firebase: your rules don't say `if true`.",
    fix: 'Your public database key lives in your frontend. With RLS off, anyone who copies it can read or change that table. Turn RLS on for every table, then add policies, because RLS with no policies blocks everything.',
  },
  {
    id: 'q05',
    area: 'database',
    severity: 'critical',
    text: 'Do your policies only let people see and change their own rows?',
    hint: 'A policy that just says `true` on private data is a red flag.',
    fix: 'Read each policy in Authentication, then Policies. A safer pattern is `auth.uid() = user_id`. Check reading, adding, editing and deleting separately.',
  },
  {
    id: 'q06',
    area: 'database',
    severity: 'critical',
    text: 'Are private uploads kept in private storage buckets?',
    hint: 'IDs, invoices, private photos and similar files.',
    fix: 'Files in a public bucket can be opened by anyone with the link. Move private uploads to a private bucket and serve them through signed links.',
  },
  // 03 / AUTH
  {
    id: 'q07',
    area: 'auth',
    severity: 'critical',
    text: 'Does your app pass the two-account test?',
    hint: "Create something as Account A, log in as Account B and open A's link.",
    fix: "Account B should get an error or nothing. If B can see A's item, add ownership checks on the server and in your database policies.",
  },
  {
    id: 'q08',
    area: 'auth',
    severity: 'critical',
    text: "When you're logged out, do private and admin pages show nothing?",
    hint: 'Paste the links into a private browser window.',
    fix: "Hiding a button doesn't protect the data behind it. The server has to check who's logged in before sending any private data, even for a second.",
  },
  {
    id: 'q09',
    area: 'auth',
    severity: 'critical',
    text: 'Are admin roles checked on the server?',
    hint: 'Not decided in the browser or stored somewhere users can edit.',
    fix: "In Supabase, don't keep roles in `user_metadata`, since users can change it themselves. Use `app_metadata` or a roles table protected by RLS, and check the role on the server.",
  },
  // 04 / PAYMENTS (behind PAYMENTS_GATE)
  {
    id: 'q10',
    area: 'payments',
    severity: 'critical',
    text: 'Does your server decide the price, not the browser?',
    hint: 'The checkout amount should come from your server, like a Stripe Price ID.',
    fix: 'If the page tells your server how much to charge, someone can change the amount. Have the server look up the price itself.',
  },
  {
    id: 'q11',
    area: 'payments',
    severity: 'critical',
    text: "Does your payment webhook check the provider's signature?",
    hint: 'Stripe: `stripe.webhooks.constructEvent` with your `whsec_` secret.',
    fix: 'Your webhook address is public. Without a signature check, anyone can send a fake "payment succeeded" message.',
  },
  {
    id: 'q12',
    area: 'payments',
    severity: 'critical',
    text: 'Do you give access only after the webhook confirms payment?',
    hint: 'Not when someone lands on the success page.',
    fix: 'People can open a success page without paying. Unlock the product or mark the order paid in the webhook handler.',
  },
  // 05 / APIS
  {
    id: 'q13',
    area: 'apis',
    severity: 'critical',
    text: "Does every API route that touches private data check who's logged in?",
    hint: 'Ask your AI tool to list every route and whether it checks the user.',
    fix: "A page that redirects to login doesn't protect the route behind it. Add a server-side user check to every route that reads or changes private data.",
  },
  {
    id: 'q14',
    area: 'apis',
    severity: 'critical',
    text: 'Is form input checked on the server, not just in the browser?',
    hint: 'Try empty fields, very long text and negative numbers.',
    fix: 'Browser form rules can be skipped. Validate every field again on the server before saving it.',
  },
  {
    id: 'q15',
    area: 'apis',
    severity: 'soon',
    text: 'Are your public forms and AI features protected from bots?',
    hint: 'A CAPTCHA or honeypot field, and a limit on AI requests per user.',
    fix: 'Bots fill forms with spam and can run up your AI bill. Add a CAPTCHA or honeypot and a per-user limit on AI requests.',
  },
  // 06 / DEPLOYS
  {
    id: 'q16',
    area: 'deploys',
    severity: 'critical',
    text: 'Does your live site have its own environment variables set in your host?',
    hint: 'Vercel or Netlify: separate values for Production and Preview.',
    fix: "Set production keys in your host's settings, then redeploy. Changes don't apply to sites that are already deployed.",
  },
  {
    id: 'q17',
    area: 'deploys',
    severity: 'critical',
    text: 'Are preview deployments kept away from your real data and live keys?',
    hint: 'Previews often get a public link.',
    fix: 'Give Preview its own variables pointing to a test database and test payment keys, and password-protect previews if your host allows it.',
  },
  {
    id: 'q18',
    area: 'deploys',
    severity: 'critical',
    text: 'Is debug mode off, with test accounts and leftover shortcuts removed?',
    hint: 'Including "temporary" admin accounts.',
    fix: 'Turn off debug or development mode in production, delete test users and sample data, and remove any temporary admin shortcuts.',
  },
  // 07 / PERFORMANCE
  {
    id: 'q19',
    area: 'performance',
    severity: 'soon',
    text: 'Have you tried your app on a real phone using mobile data?',
    hint: 'Not just your laptop on Wi-Fi.',
    fix: 'Do the main thing your app does on a phone on mobile data. If it feels slow, start with the slowest page and measure it before changing anything.',
  },
  {
    id: 'q20',
    area: 'performance',
    severity: 'soon',
    text: 'Do long lists load a page at a time instead of everything at once?',
    hint: 'Orders, users, messages, posts.',
    fix: 'Loading every row at once gets slower as your data grows. Add paging or a limit to large lists.',
  },
  {
    id: 'q21',
    area: 'performance',
    severity: 'soon',
    text: 'Are your images compressed and sized for the screen?',
    hint: 'A photo straight from a phone camera is often several megabytes.',
    fix: "Resize and compress images before uploading, or use your framework's image component.",
  },
  // 08 / COST
  {
    id: 'q22',
    area: 'cost',
    severity: 'soon',
    text: 'Do you know roughly what your app costs to run each month?',
    hint: 'Hosting, database, AI, email and any other paid tools.',
    fix: 'List every paid service and what you paid last month, so you notice when a bill starts growing.',
  },
  {
    id: 'q23',
    area: 'cost',
    severity: 'soon',
    text: 'Do you have spending limits or billing alerts on your paid services?',
    hint: 'Especially AI providers.',
    fix: 'Set spending limits where available, and billing alerts at about half and most of your expected monthly spend.',
  },
  {
    id: 'q24',
    area: 'cost',
    severity: 'soon',
    text: 'Is each user limited in how many AI requests they can make?',
    hint: 'Per hour or per day.',
    fix: 'Without a limit, one user or one bot can run up your bill overnight. Add a per-user limit on the server.',
  },
]

export function questionsFor(area: AreaId): readonly Question[] {
  return QUESTIONS.filter((q) => q.area === area)
}
