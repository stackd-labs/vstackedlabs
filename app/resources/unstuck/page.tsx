import type { Metadata } from 'next'
import UnstuckPage from '@/lead-magnets/unstuck/UnstuckPage'

const TITLE = 'The Unstuck Kit'
const DESCRIPTION =
  'Free Unstuck Kit for AI builders: 12 copy-paste prompts and a 5-step routine for when Claude Code, Cursor, Lovable or Bolt keeps breaking things.'
const URL = 'https://www.stackdstudiosai.com/resources/unstuck'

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

export default function UnstuckRoute() {
  return <UnstuckPage />
}
