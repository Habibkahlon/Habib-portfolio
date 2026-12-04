/**
 * Section entrances: one shared set of rules, three different movements.
 *
 *   heading  flips in with rotateX
 *   card     pops up with a slight overshoot
 *   subtitle slides down
 *
 * Elements opt in with data-reveal="heading|card|subtitle".
 *
 * Rules (CLAUDE.md / PROMPT.md):
 * - Content is readable at rest. Pending elements sit at 55% opacity, never 0.
 * - Reduced motion: nothing is loaded and nothing moves.
 * - GSAP is loaded lazily, after first paint, so it never touches LCP.
 * - Normal scrolling only: no pinning, no scroll-jacking.
 */
type Kind = 'heading' | 'card' | 'subtitle'

/** Shared by every kind. */
const SHARED = {
  /** Never fully hidden. */
  pendingOpacity: 0.55,
  /** Elements this far down the viewport trigger. */
  start: 'top 92%',
  /** Seconds between items entering together. */
  stagger: 0.12,
  /** Elements already within this fraction of the viewport are left alone. */
  inViewAtLoad: 0.9,
}

/** What differs per kind: where it starts, how long, and the feel. */
const RULES: Record<
  Kind,
  { from: gsap.TweenVars; duration: number; ease: string; clearProps: string }
> = {
  heading: {
    from: { rotationX: -78, y: 16, transformOrigin: '50% 100%', transformPerspective: 700 },
    duration: 0.95,
    ease: 'power3.out',
    clearProps: 'transform,opacity,transformOrigin,transformPerspective',
  },
  card: {
    from: { y: 46, scale: 0.93 },
    duration: 0.75,
    ease: 'back.out(1.8)',
    clearProps: 'transform,opacity',
  },
  subtitle: {
    from: { y: -24 },
    duration: 0.7,
    ease: 'power2.out',
    clearProps: 'transform,opacity',
  },
}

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
    ;(Object.keys(RULES) as Kind[]).forEach((kind) => {
      const rule = RULES[kind]
      const all = gsap.utils.toArray<HTMLElement>(`[data-reveal="${kind}"]`)
      // Anything already on screen stays as it is: no flash, no delay.
      const below = all.filter(
        (el) => el.getBoundingClientRect().top > window.innerHeight * SHARED.inViewAtLoad,
      )
      if (below.length === 0) return

      gsap.set(below, { ...rule.from, opacity: SHARED.pendingOpacity })
      ScrollTrigger.batch(below, {
        start: SHARED.start,
        once: true,
        interval: 0.1,
        batchMax: 4,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            x: 0,
            scale: 1,
            rotationX: 0,
            opacity: 1,
            duration: rule.duration,
            ease: rule.ease,
            stagger: SHARED.stagger,
            overwrite: true,
            clearProps: rule.clearProps,
          })
        },
      })
    })
  })

  return () => context.revert()
}
