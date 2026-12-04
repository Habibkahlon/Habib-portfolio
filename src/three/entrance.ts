/**
 * The shared fly-in rule used by the hero letters and the closing name mark:
 * each piece arrives from depth with a small tumble, overshoots a little, and
 * settles. One place for the numbers, so both entrances feel related.
 */
export const ENTRANCE = {
  /** Seconds each piece takes to arrive. */
  duration: 0.9,
  /** Seconds between pieces. 19 letters => settled in about 1.5 s. */
  stagger: 0.03,
  /** Overshoot strength (easeOutBack). */
  overshoot: 1.35,
}

/** Deterministic pseudo-random in [0, 1) so the entrance is the same each load. */
export function seeded(index: number, salt: number): number {
  const v = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453
  return v - Math.floor(v)
}

export function easeOutBack(t: number, c1 = ENTRANCE.overshoot): number {
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

export interface FlyIn {
  /** 0 when still far away, 1 at rest (briefly above 1 on overshoot). */
  progress: number
  z: number
  y: number
  rx: number
  ry: number
  scale: number
}

export function flyIn(elapsed: number, index: number): FlyIn {
  const local = Math.min(1, Math.max(0, (elapsed - index * ENTRANCE.stagger) / ENTRANCE.duration))
  const e = easeOutBack(local)
  const away = 1 - e
  return {
    progress: local,
    z: away * -(650 + seeded(index, 1) * 500),
    y: away * (seeded(index, 2) - 0.5) * 320,
    rx: away * (seeded(index, 3) - 0.5) * 3,
    ry: away * (seeded(index, 4) - 0.5) * 3,
    scale: 0.55 + 0.45 * Math.min(e, 1.04),
  }
}

export function entranceEnd(count: number): number {
  return (Math.max(1, count) - 1) * ENTRANCE.stagger + ENTRANCE.duration
}
