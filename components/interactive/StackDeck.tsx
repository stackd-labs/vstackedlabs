'use client'

import { Children, useEffect, useRef, type ReactNode } from 'react'
import { SECTIONS } from './data'

const NAV = 72 // fixed site header plus a little air
const STEP = 6 // how much lower each card parks than the one before it
const QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

/**
 * NOT IN USE (Chanel, 2026-12-15: regular scrolling page for now). Kept so the effect can come back.
 * To restore: wrap the sections in app/interactive/page.tsx with it and give Card a near full-screen min-height.
 *
 * The stacked cards. On large screens each card parks under the header and the next one slides
 * over it while it shrinks and dims. On phones, tablets and with reduced motion it is a normal page.
 *
 * Cards taller than the screen park by their BOTTOM edge instead (negative `top`), so everything
 * in them can be read before the next card covers it. Anchors sit outside the sticky cards because
 * a parked card reports itself as already in view and links to it would not scroll.
 */
export default function StackDeck({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const cards = Children.toArray(children)

  useEffect(() => {
    const el = root.current
    if (!el) return
    const items = Array.from(el.querySelectorAll<HTMLElement>(':scope > [data-card]'))
    const inner = items.map((c) => c.firstElementChild as HTMLElement)
    const shade = items.map((c) => c.querySelector<HTMLElement>('[data-shade]')!)
    const anchors = Array.from(el.querySelectorAll<HTMLElement>(':scope > [data-anchor]'))
    const mq = window.matchMedia(QUERY)
    let frame = 0

    function paint() {
      frame = 0
      const on = mq.matches
      const rects = on ? items.map((c) => c.getBoundingClientRect()) : []
      items.forEach((_, i) => {
        let p = 0
        if (on && i < items.length - 1) {
          const span = Math.min(rects[i].height, window.innerHeight)
          p = Math.min(1, Math.max(0, (rects[i].bottom - rects[i + 1].top) / span))
        }
        inner[i].style.transform = p ? `scale(${1 - p * 0.05})` : ''
        shade[i].style.opacity = String(p * 0.6)
      })
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    function measure() {
      items.forEach((c, i) => {
        c.style.top = mq.matches ? `${Math.min(NAV + i * STEP, window.innerHeight - c.offsetHeight - 12)}px` : ''
      })
      queue()
    }

    // Keyboard focus can land on something in a covered card. Bring that card back into view.
    function onFocus(e: FocusEvent) {
      if (!mq.matches) return
      const target = e.target as HTMLElement
      const i = items.findIndex((c) => c.contains(target))
      if (i < 0 || i === items.length - 1) return
      const t = target.getBoundingClientRect()
      if (t.bottom <= items[i + 1].getBoundingClientRect().top) return
      const within = t.top - items[i].getBoundingClientRect().top
      const cardTop = anchors[i].getBoundingClientRect().top + window.scrollY
      window.scrollTo({ top: cardTop - NAV + Math.max(0, within - window.innerHeight * 0.5), behavior: 'instant' })
    }

    const ro = new ResizeObserver(measure)
    items.forEach((c) => ro.observe(c))
    measure()
    mq.addEventListener('change', measure)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', queue, { passive: true })
    el.addEventListener('focusin', onFocus)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
      mq.removeEventListener('change', measure)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', queue)
      el.removeEventListener('focusin', onFocus)
    }
  }, [])

  return (
    <div ref={root} className="px-2 sm:px-4 pt-[72px] pb-4">
      {cards.flatMap((card, i) => [
        <div key={`a-${i}`} id={SECTIONS[i].id} data-anchor className="scroll-mt-[72px]" />,
        <div key={`c-${i}`} data-card className="mb-5 lg:motion-safe:sticky">
          <div className="relative origin-top rounded-2xl overflow-hidden border border-[var(--t-line-hi)] bg-[var(--t-bg)] shadow-[0_-18px_50px_-12px_rgba(0,0,0,0.9)]">
            {card}
            <div data-shade className="absolute inset-0 bg-black opacity-0 pointer-events-none" aria-hidden="true" />
          </div>
        </div>,
      ])}
    </div>
  )
}
