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
    ]
  },
};

export default nextConfig;
