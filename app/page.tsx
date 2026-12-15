import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import TechHero from '@/components/tech/TechHero'
import StackTicker from '@/components/tech/StackTicker'
import CommandPalette from '@/components/tech/CommandPalette'
import DivisionMatrix from '@/components/tech/DivisionMatrix'
import Diagnostics from '@/components/tech/Diagnostics'
import Pipeline from '@/components/tech/Pipeline'
import PageClose from '@/components/tech/PageClose'
import LaunchGuide from '@/components/tech/LaunchGuide'
import { TechFooter } from '@/components/tech/TechCTA'
import { MISSION, TAGLINE_TEXT } from '@/components/tech/data'

const TITLE = `Stackd Studios AI: ${TAGLINE_TEXT}`
const DESCRIPTION =
  `${MISSION} Training, app rescue, launch help, a builder community and a game publishing collective.`

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: 'https://www.stackdstudiosai.com' },
  openGraph: { title: TITLE, description: DESCRIPTION, url: 'https://www.stackdstudiosai.com', images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
}

export default function HomePage() {
  return (
    <div className="tech-root min-h-screen">
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        <TechHero />
        <StackTicker />
        <CommandPalette />
        <Diagnostics />
        <LaunchGuide />
        <DivisionMatrix />
        <Pipeline />
        <PageClose from={6} />
      </main>
      <TechFooter />
    </div>
  )
}
