import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import ServicesContent from '@/components/tech/ServicesContent'
import PageClose from '@/components/tech/PageClose'
import { SERVICE_PAGES } from '@/components/tech/services-data'
import { TechFooter } from '@/components/tech/TechCTA'

const TITLE = 'Services: rescue, quick help and builds | Stackd Studios AI'
const DESCRIPTION =
  'Stuck, broken or almost done? Get quick help, a full rescue, or a site or app built for you. Every project gets a clear quote before work starts.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.stackdstudiosai.com/services' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: 'https://www.stackdstudiosai.com/services', images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
}

export default function ServicesPage() {
  return (
    <div className="tech-root min-h-screen" data-accent="purple">
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        <ServicesContent page="services" />
        <PageClose first={SERVICE_PAGES.services.form.first} />
      </main>
      <TechFooter />
    </div>
  )
}
