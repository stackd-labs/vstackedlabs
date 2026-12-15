import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import ServicesContent from '@/components/tech/ServicesContent'
import PageClose from '@/components/tech/PageClose'
import { SERVICE_PAGES } from '@/components/tech/services-data'
import { TechFooter } from '@/components/tech/TechCTA'

const TITLE = 'Learn to build with AI | Stackd Studios AI'
const DESCRIPTION =
  'Programs for beginners, vibe coders, developers, teens and seniors. Build something real with AI, understand how it works, and finish it.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.stackdstudiosai.com/learn' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: 'https://www.stackdstudiosai.com/learn', images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
}

export default function LearnPage() {
  return (
    <div className="tech-root min-h-screen" data-accent="green">
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        <ServicesContent page="learn" />
        <PageClose first={SERVICE_PAGES.learn.form.first} />
      </main>
      <TechFooter />
    </div>
  )
}
