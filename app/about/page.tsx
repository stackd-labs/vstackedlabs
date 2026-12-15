import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import AboutContent from '@/components/tech/AboutContent'
import PageClose from '@/components/tech/PageClose'
import { TechFooter } from '@/components/tech/TechCTA'

const TITLE = 'About Stackd Studios AI'
const DESCRIPTION =
  'We help people building with AI build, rescue and ship their apps, sites and games. Meet Stackd Studios AI: how we work, what we do and why we exist.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.stackdstudiosai.com/about' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: 'https://www.stackdstudiosai.com/about', images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
}

export default function AboutPage() {
  return (
    <div className="tech-root min-h-screen">
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        <AboutContent />
        <PageClose />
      </main>
      <TechFooter />
    </div>
  )
}
