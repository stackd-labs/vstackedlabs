import type { Metadata } from 'next'
import SelfAudit from '@/lead-magnets/self-audit/SelfAudit'

const TITLE = 'The 8-Check Self-Audit: how ready is your app?'
const DESCRIPTION =
  'A free 8-check self-audit for apps built with AI tools. Answer 24 questions and see where your app stands on security, database, auth, payments and more.'
const URL = 'https://www.stackdstudiosai.com/resources/check'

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

export default function CheckPage() {
  return <SelfAudit />
}
