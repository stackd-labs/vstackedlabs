import type { NextConfig } from "next";

// Marketing pages removed for the dark-tech rebuild (see docs/PAGE-INVENTORY.md).
// Temporary redirects to the homepage; drop a route from this list when its page comes back.
const REMOVED_ROUTES = [
  '/ai-toolkit', '/build', '/builders', '/business-brain', '/cart',
  '/contact', '/ecosystem', '/enterprise', '/free/toolkit', '/industries', '/interactive',
  '/lab', '/lab/:path*', '/learn', '/pricing', '/rescue', '/sitemap', '/store',
  '/teams', '/preview', '/admin', '/admin/:path*',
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
      // Was '/work' -> '/' (April 2026, "hide /work page from users"). Now the Starter Kit's short link.
      // Exact match only: the portfolio images under /work/*.jpg are not affected.
      { source: '/work', destination: '/resources/work', permanent: false },
      // The guide used to be a public file; it is gated behind the signup form now.
      { source: '/Stackd-Before-You-Launch-Checklist.pdf', destination: '/#launch-guide', permanent: false },
      ...REMOVED_ROUTES.map((source) => ({ source, destination: '/', permanent: false })),
    ]
  },
};

export default nextConfig;
