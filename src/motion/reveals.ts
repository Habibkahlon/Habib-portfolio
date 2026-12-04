/**
 * Scroll reveals for elements marked with `data-reveal`.
 *
 * Rules (CLAUDE.md / PROMPT.md):
 * - Content is readable at rest. Pending elements sit at 55% opacity and 28px
 *   low, never at opacity 0, so nothing ever waits on an observer to appear.
 * - Reduced motion: nothing is loaded and nothing moves.
 * - GSAP is loaded lazily, after first paint, so it never touches LCP.
 * - No pinning, no scroll-jacking: normal scrolling only.
 */
const PENDING = { y: 28, opacity: 0.55 }

export async function initReveals(): Promise<() => void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {}
  }

  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  gsap.registerPlugin(ScrollTrigger)

  const context = gsap.context(() => {
    const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]')
    // Elements already on screen stay as they are: no flash, no delay.
    const below = targets.filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight * 0.9,
    )
    if (below.length === 0) return

    gsap.set(below, PENDING)
    ScrollTrigger.batch(below, {
      start: 'top 92%',
      once: true,
      interval: 0.1,
      batchMax: 4,
      onEnter: (batch) => {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.12,
          overwrite: true,
          clearProps: 'transform,opacity',
        })
      },
    })
  })

  return () => context.revert()
}
