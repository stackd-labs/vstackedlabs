import type { Metadata } from 'next'
import TechNav from '@/components/tech/TechNav'
import { TechFooter } from '@/components/tech/TechCTA'

// Free resources (lead magnets). Moved in from stackd-labs/stackd-lead-magnets; they now use the
// site's own nav, footer, fonts and styles instead of a copy.
export const metadata: Metadata = {
  title: { default: 'Free resources | Stackd Studios AI', template: '%s | Stackd Studios AI' },
  description: 'Free checklists and guides from Stackd Studios AI for people building apps with AI tools.',
}

export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tech-root min-h-screen">
      <TechNav />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <TechFooter />
    </div>
  )
}
