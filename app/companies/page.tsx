import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import ServicesContent from '@/components/tech/ServicesContent'
import PageClose from '@/components/tech/PageClose'
import { SERVICE_PAGES } from '@/components/tech/services-data'
import { TechFooter } from '@/components/tech/TechCTA'

const TITLE = 'For companies | Stackd Studios AI'
const DESCRIPTION =
  'Custom software, AI tools, automations, technical teams and hiring for companies. Scoped to fit, with a clear quote before work starts.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.stackdstudiosai.com/companies' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: 'https://www.stackdstudiosai.com/companies', images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
}

export default function CompaniesPage() {
  return (
    <div className="tech-root min-h-screen" data-accent="blue">
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        <ServicesContent page="companies" />
        <PageClose first={SERVICE_PAGES.companies.form.first} />
      </main>
      <TechFooter />
    </div>
  )
}
