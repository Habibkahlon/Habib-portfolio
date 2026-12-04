import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { whenIdleAfterLoad } from '../lib/idle'

// Loaded as its own chunk, and only after first paint.
const Scenes = lazy(() => import('./Scenes'))

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Devices that should get the static poster instead of the 3D scene. Measured
 * cost of starting the 3D is high on slow CPUs, so budget phones skip it
 * rather than pay for it and then fall back. Browsers that don't report
 * memory (Safari, Firefox) are given the benefit of the doubt, and the
 * frame-time guard still protects them afterwards.
 */
function isWeakDevice(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const memory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined
  const cores = navigator.hardwareConcurrency > 0 ? navigator.hardwareConcurrency : undefined
  const phone = window.matchMedia('(max-width: 699px)').matches
  if ((memory !== undefined && memory <= 2) || (cores !== undefined && cores <= 2)) return true
  // Phones with 4 GB or less (typical budget and some mid-range Android).
  return phone && memory !== undefined && memory <= 4
}

const params = new URLSearchParams(window.location.search)
/** `?3d=force` skips the weak-device and frame-time checks (for testing). */
const FORCE = params.get('3d') === 'force' || params.get('3d') === 'now'

/** The static poster is used when any of these is true. */
function shouldUsePoster(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  // `?3d=off` forces the poster, for testing the fallback.
  if (params.get('3d') === 'off') return true
  if (!hasWebGL()) return true
  return !FORCE && isWeakDevice()
}

/**
 * How long after load the 3D waits before starting. The page is fully usable
 * (HTML name, poster, scroll reveals) first; the 3D is an enhancement that
 * arrives once the main thread has been quiet. `?3d=now` skips the wait.
 */
const START_DELAY_MS = params.get('3d') === 'now' ? 0 : 2500

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)

export function ThreeLayer() {
  const [enabled, setEnabled] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (shouldUsePoster()) return
    return whenIdleAfterLoad(() => setEnabled(true), START_DELAY_MS)
  }, [])

  // The hero reports ready (letters are on screen) or failed (WebGL lost, or
  // frames too slow). On failure everything reverts to the HTML name + poster.
  const onHero = useCallback((ready: boolean) => {
    const root = document.documentElement
    if (ready) {
      root.dataset.three = 'on'
      const hero = slot('hero')
      if (hero) hero.dataset.ready = 'true'
    } else {
      delete root.dataset.three
      delete root.dataset.mark
      setFailed(true)
    }
  }, [])

  const onMark = useCallback((ready: boolean) => {
    if (ready) document.documentElement.dataset.mark = 'on'
    else delete document.documentElement.dataset.mark
  }, [])

  useEffect(
    () => () => {
      delete document.documentElement.dataset.three
      delete document.documentElement.dataset.mark
    },
    [],
  )

  if (!enabled || failed) return null
  return (
    <Suspense fallback={null}>
      <Scenes
        heroSlot={slot('hero')}
        markSlot={slot('mark')}
        onHero={onHero}
        onMark={onMark}
        force={FORCE}
      />
    </Suspense>
  )
}
