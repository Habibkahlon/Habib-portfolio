/**
 * Works out, from plain scroll geometry, where the 3D object should be on
 * screen and how "built" it is. No pinning and no scroll-jacking: the page
 * scrolls normally and the desktop Work column uses CSS `position: sticky`,
 * which releases by itself at the end of the section.
 */
export interface StageFrame {
  /** Centre of the object, in viewport pixels. */
  cx: number
  cy: number
  /** Diameter of the object, in viewport pixels. */
  d: number
  /** 0 = wireframe blueprint, 1 = solid. */
  fill: number
  /** False once the object is off screen, so rendering can pause. */
  visible: boolean
}

interface Box {
  cx: number
  cy: number
  d: number
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function boxOf(name: string): Box | null {
  const el = document.querySelector(`[data-stage="${name}"]`)
  if (!el) return null
  const r = el.getBoundingClientRect()
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, d: Math.min(r.width, r.height) }
}

export function measureStage(desktop: boolean): StageFrame {
  const vw = window.innerWidth
  const vh = window.innerHeight

  const hero = boxOf('hero')
  const work = boxOf('work')
  const contact = boxOf('contact')
  const workSection = document.getElementById('work')?.getBoundingClientRect()
  const contactSection = document.getElementById('contact')?.getBoundingClientRect()

  let frame: Box = hero ?? { cx: vw / 2, cy: vh / 2, d: 0 }

  // Hero to Work (desktop): the object glides into the sticky Work column.
  if (desktop && hero && work && workSection) {
    const t = ease(clamp01((vh * 0.95 - workSection.top) / (vh * 0.8)))
    frame = {
      cx: lerp(hero.cx, work.cx, t),
      cy: lerp(hero.cy, work.cy, t),
      d: lerp(hero.d, work.d, t),
    }
  }

  // End of the story: a small version lands beside Contact.
  if (contact && contactSection) {
    const t = ease(clamp01((vh * 0.95 - contactSection.top) / (vh * 0.45)))
    if (t > 0) frame = { cx: contact.cx, cy: contact.cy, d: contact.d * t }
  }

  let fill: number
  if (desktop && workSection) {
    // Fills while the Work column is stuck, finishing as it releases.
    fill = clamp01((vh * 0.3 - workSection.top) / Math.max(1, workSection.height - vh * 0.9))
  } else {
    fill = clamp01(window.scrollY / (vh * 0.8))
  }

  const half = frame.d / 2
  const visible =
    frame.d > 1 &&
    frame.cx + half > 0 &&
    frame.cx - half < vw &&
    frame.cy + half > 0 &&
    frame.cy - half < vh

  return { cx: frame.cx, cy: frame.cy, d: frame.d, fill, visible }
}
