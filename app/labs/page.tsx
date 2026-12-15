import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import LabsContent from '@/components/tech/LabsContent'
import PageClose from '@/components/tech/PageClose'
import { TechFooter } from '@/components/tech/TechCTA'

const TITLE = 'Stackd Labs | Stackd Studios AI'
const DESCRIPTION =
  'Stackd Labs is where Stackd Studios AI builds its own products: Business Brain, the Stackd Interactive game publishing collective, and new SaaS, AI tools and experiments in development.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.stackdstudiosai.com/labs' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: 'https://www.stackdstudiosai.com/labs', images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
}

export default function LabsPage() {
  return (
    <div className="tech-root min-h-screen">
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        <LabsContent />
        <PageClose />
      </main>
      <TechFooter />
    </div>
  )
}
