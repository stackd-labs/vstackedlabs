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
    // Free resources (app/resources): gated PDFs are read from private/ by the download route.
    '/resources/api/lead-magnets/download': ['./private/before-you-launch.pdf'],
  },
  async redirects() {
    return [
      // Short links to the free resources.
      { source: '/launch-guide', destination: '/resources/launch-guide', permanent: false },
      { source: '/check', destination: '/resources/check', permanent: false },
      { source: '/founding', destination: '/resources/founding', permanent: false },
      { source: '/unstuck', destination: '/resources/unstuck', permanent: false },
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
