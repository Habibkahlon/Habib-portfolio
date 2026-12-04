import { lazy, Suspense, useCallback, useEffect, useState } from 'react'

// Loaded as its own chunk, and only after first paint.
const Scene = lazy(() => import('./Scene'))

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

/** The static poster is used when any of these is true. */
function shouldUsePoster(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  // `?3d=off` forces the poster, for testing the fallback.
  if (new URLSearchParams(window.location.search).get('3d') === 'off') return true
  return isWeakDevice() || !hasWebGL()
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

export function ThreeLayer() {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    if (shouldUsePoster()) return
    return whenIdleAfterLoad(() => setEnabled(true))
  }, [])

  const onStatus = useCallback((ready: boolean) => {
    const root = document.documentElement
    if (ready) root.dataset.three = 'on'
    else delete root.dataset.three
    const canvas = document.querySelector('.stage-canvas')
    if (canvas instanceof HTMLElement) canvas.dataset.ready = String(ready)
  }, [])

  useEffect(
    () => () => {
      delete document.documentElement.dataset.three
    },
    [],
  )

  if (!enabled) return null
  return (
    <Suspense fallback={null}>
      <Scene onStatus={onStatus} />
    </Suspense>
  )
}
