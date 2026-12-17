import type { NextConfig } from "next";

// Marketing pages removed for the dark-tech rebuild (see docs/PAGE-INVENTORY.md).
// Temporary redirects to the homepage; drop a route from this list when its page comes back.
const REMOVED_ROUTES = [
  '/ai-toolkit', '/build', '/builders', '/business-brain', '/cart',
  '/contact', '/ecosystem', '/free/toolkit', '/industries',
  '/lab', '/lab/:path*',
  // Hidden for now (Chanel, 2026-12-15); app/labs still exists. To bring it back: drop this line, set LABS_PAGE_ON
  // in lib/site-search.ts, and re-add the links in TechNav, TechCTA and app/sitemap.ts.
  '/labs',
  '/pricing', '/rescue', '/sitemap', '/store',
  '/preview', '/admin', '/admin/:path*',
]

// Lead magnets (stackd-labs/stackd-lead-magnets) are their own Vercel project, shown on this domain
// under /resources (that app has basePath '/resources'). Put its production URL here once the
// Vercel project exists, e.g. 'https://stackd-lead-magnets.vercel.app' (no trailing slash).
// While this is still the placeholder, the rewrites and the /launch-guide redirect below stay off,
// so merging before the project is live can't break anything.
const LEAD_MAGNETS_ORIGIN = 'https://REPLACE-WITH-LEAD-MAGNETS-PROJECT.vercel.app'
const LEAD_MAGNETS_LIVE = !LEAD_MAGNETS_ORIGIN.includes('REPLACE-WITH')

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  // The gated launch guide PDF is read from private/ at request time; ship it with that route.
  outputFileTracingIncludes: {
    '/api/launch-guide': ['./private/launch-guide.pdf'],
  },
  async redirects() {
    return [
      { source: '/work', destination: '/', permanent: false },
      { source: '/teams', destination: '/companies', permanent: false },
      { source: '/enterprise', destination: '/companies', permanent: false },
      // The guide used to be a public file; it is gated behind the signup form now.
      { source: '/Stackd-Before-You-Launch-Checklist.pdf', destination: '/#launch-guide', permanent: false },
      ...REMOVED_ROUTES.map((source) => ({ source, destination: '/', permanent: false })),
      // Short links to lead magnets (the homepage section and /api/launch-guide are unchanged).
      // /check is the 8-Check Self-Audit (stackd-lead-magnets PR #2).
      // /founding is What a Free Look Finds (stackd-lead-magnets PR #3).
      ...(LEAD_MAGNETS_LIVE
        ? [
            { source: '/launch-guide', destination: '/resources/launch-guide', permanent: false },
            { source: '/check', destination: '/resources/check', permanent: false },
            { source: '/founding', destination: '/resources/founding', permanent: false },
          ]
        : []),
    ]
  },
  async rewrites() {
    if (!LEAD_MAGNETS_LIVE) return []
    return [
      { source: '/resources', destination: `${LEAD_MAGNETS_ORIGIN}/resources` },
      { source: '/resources/:path+', destination: `${LEAD_MAGNETS_ORIGIN}/resources/:path+` },
    ]
  },
};

export default nextConfig;
