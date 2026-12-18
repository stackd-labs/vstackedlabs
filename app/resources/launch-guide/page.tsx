import type { Metadata } from 'next'
import LandingPage from '@/lead-magnets/before-you-launch/LandingPage'
import { PAGE_COUNT } from '@/lead-magnets/before-you-launch/emails'

const TITLE = 'Before You Launch: a free security checklist for AI-built apps'
const DESCRIPTION = `A free ${PAGE_COUNT}-page security and readiness checklist for apps built with Claude Code, Cursor, Lovable, Bolt and similar AI tools. Start with the five checks that matter most.`
const URL = 'https://www.stackdstudiosai.com/resources/launch-guide'

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | Stackd Studios AI` },
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    type: 'website',
    images: [{ url: 'https://www.stackdstudiosai.com/og-image.png', width: 1200, height: 630, alt: 'Stackd Studios AI' }],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['https://www.stackdstudiosai.com/og-image.png'] },
}

export default function LaunchGuidePage() {
  return <LandingPage />
}
