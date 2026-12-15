import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import CareersContent from '@/components/tech/CareersContent'
import PageClose from '@/components/tech/PageClose'
import { TechFooter } from '@/components/tech/TechCTA'

const TITLE = 'Careers at Stackd Studios AI: remote roles'
const DESCRIPTION =
  'Join the remote team that helps people build, rescue and ship with AI. Contract, freelance, part-time and full-time roles for builders, designers and operators, plus an affiliate and creator program.'

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.stackdstudiosai.com/careers' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: 'https://www.stackdstudiosai.com/careers', images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
}

export default function CareersPage() {
  return (
    <div className="tech-root min-h-screen">
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        <CareersContent />
        <PageClose />
      </main>
      <TechFooter />
    </div>
  )
}
