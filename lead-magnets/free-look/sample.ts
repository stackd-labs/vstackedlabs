/**
 * The example free look for a made-up pet-sitting app. Written once here and used by the page,
 * the private sample page (/resources/founding/sample) and email 1's description. Edit this file
 * to change the sample: there's no PDF to rebuild.
 */

/**
 * Shown on every view of the sample, so nobody reads it as a real report about a real business.
 * The app has a generic name on purpose: a product-style name could match a real app.
 */
export const EXAMPLE_TAG = 'Example free look'
export const EXAMPLE_LABEL = `${EXAMPLE_TAG} for a sample app. The app is made up, and these are not a real client's results.`

export interface Finding {
  n: number
  title: string
  body: string
  why: string
}

export const SAMPLE = {
  heading: 'EXAMPLE FREE LOOK SUMMARY',
  app: 'Sample Pet-Sitting App',
  does: 'Pet owners book sitters, pay a deposit and share notes about their pets.',
  builtWith: 'Lovable + Supabase + Stripe',
  groups: [
    {
      label: 'FIX BEFORE LAUNCH',
      status: 'red' as const,
      findings: [
        {
          n: 1,
          title: 'Anyone can read every booking.',
          body: "Row-level security is off on the bookings table. Because the database key lives in the app, anyone who opens the browser tools can read every customer's name, address and pet notes.",
          why: "that's private data for every customer, open to strangers.",
        },
        {
          n: 2,
          title: 'The deposit is set in the browser.',
          body: 'The checkout page sends the deposit amount to Stripe. Someone can change it to $0.01 and the booking still goes through.',
          why: 'people can book without paying the real deposit.',
        },
      ],
    },
    {
      label: 'FIX SOON',
      status: 'yellow' as const,
      findings: [
        {
          n: 3,
          title: 'Any logged-in user can open the admin page.',
          body: "The admin link is hidden from the menu, but the page itself doesn't check who's asking.",
          why: "a curious customer could see or change other people's bookings.",
        },
      ],
    },
  ],
  looksFine: ['Secret keys are kept on the server, not in the app code.', 'Live and preview sites use separate settings.'],
  first: 'Turn on row-level security for the bookings table and add a policy so people only see their own bookings.',
} as const
