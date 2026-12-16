import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import PageClose from '@/components/tech/PageClose'
import { TechFooter } from '@/components/tech/TechCTA'
import Hero from '@/components/interactive/Hero'
import UnfinishedGame from '@/components/interactive/UnfinishedGame'
import HowItWorks from '@/components/interactive/HowItWorks'
import CurrentIssue from '@/components/interactive/CurrentIssue'
import PodsAndGuilds from '@/components/interactive/PodsAndGuilds'
import PitchNight from '@/components/interactive/PitchNight'
import Events from '@/components/interactive/Events'
import JoinCommunity from '@/components/interactive/JoinCommunity'
import Faq from '@/components/interactive/Faq'
import SignupDialog from '@/components/interactive/SignupDialog'
import { FAQ, PITCH_LINE, PROJECT_NAME, SECTIONS } from '@/components/interactive/data'

const PAGE_URL = 'https://www.stackdstudiosai.com/interactive'
const TITLE = `${PROJECT_NAME} | Finish your game with us`
const DESCRIPTION = `${PITCH_LINE} Send in your game, share an idea or join the community.`
const IMAGE = { url: '/og-image.png', width: 1200, height: 630, alt: 'Stackd Studios AI' }

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PAGE_URL, type: 'website', images: [IMAGE] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [IMAGE] },
}

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
}

const BLOCKS = [Hero, UnfinishedGame, HowItWorks, PitchNight, CurrentIssue, Events, PodsAndGuilds, JoinCommunity, Faq]

/** BLOCKS must stay in the same order as SECTIONS in components/interactive/data.ts. */
export default function InteractivePage() {
  return (
    <div className="tech-root min-h-screen" data-accent="orange">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        {BLOCKS.map((Block, i) => (
          <div key={SECTIONS[i].id} id={SECTIONS[i].id} className={`scroll-mt-16 ${i ? 'border-t border-[var(--t-line)]' : 'pt-16'}`}>
            <Block />
          </div>
        ))}
        <PageClose />
      </main>
      <TechFooter />
      <SignupDialog />
    </div>
  )
}
