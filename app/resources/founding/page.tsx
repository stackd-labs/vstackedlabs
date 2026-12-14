import type { Metadata } from 'next'
import FreeLookPage from '@/lead-magnets/free-look/FreeLookPage'

const TITLE = 'What a Free Look Finds'
const DESCRIPTION =
  'See exactly what a Stackd founding-member free look gives you: a short written summary of the biggest security issues in one app. Sample inside.'
const URL = 'https://www.stackdstudiosai.com/resources/founding'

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

export default function FoundingPage() {
  return <FreeLookPage />
}
