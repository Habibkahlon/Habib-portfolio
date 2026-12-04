import { lazy, Suspense, useCallback, useEffect, useState } from 'react'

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

function isWeakDevice(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2
  const fewCores = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2
  return lowMemory || fewCores
}

const params = new URLSearchParams(window.location.search)
/** `?3d=force` skips the weak-device and frame-time checks (for testing). */
const FORCE = params.get('3d') === 'force'

/** The static poster is used when any of these is true. */
function shouldUsePoster(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  // `?3d=off` forces the poster, for testing the fallback.
  if (params.get('3d') === 'off') return true
  if (!hasWebGL()) return true
  return !FORCE && isWeakDevice()
}

function whenIdleAfterLoad(callback: () => void): () => void {
  let cancelled = false
  let idleHandle = 0
  let usedIdle = false
  const run = () => {
    if (cancelled) return
    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(callback, { timeout: 1500 })
      usedIdle = true
    } else {
      idleHandle = globalThis.setTimeout(callback, 300) as unknown as number
    }
  }
  if (document.readyState === 'complete') run()
  else window.addEventListener('load', run, { once: true })
  return () => {
    cancelled = true
    window.removeEventListener('load', run)
    if (usedIdle) window.cancelIdleCallback(idleHandle)
    else globalThis.clearTimeout(idleHandle)
  }
}

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)

export function ThreeLayer() {
  const [enabled, setEnabled] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (shouldUsePoster()) return
    return whenIdleAfterLoad(() => setEnabled(true))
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
