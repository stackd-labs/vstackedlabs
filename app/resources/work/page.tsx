import type { Metadata } from 'next'
import StarterKitPage from '@/lead-magnets/starter-kit/StarterKitPage'

const TITLE = 'First Paid Task Starter Kit'
const DESCRIPTION =
  'A free starter kit for finding legitimate remote work: 12 red flags of a fake job offer, how Stackd Excel works, and a checklist for your first paid project.'
const URL = 'https://www.stackdstudiosai.com/resources/work'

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

export default function StarterKitRoute() {
  return <StarterKitPage />
}
