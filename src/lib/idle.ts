/**
 * Runs `callback` once the page has loaded, `delayMs` have passed, and the
 * browser reports an idle moment. Used to keep non-essential enhancements
 * (scroll reveals, the 3D scene) from competing with loading and first input.
 * Returns a function that cancels it.
 */
export function whenIdleAfterLoad(callback: () => void, delayMs = 0): () => void {
  let cancelled = false
  let timer = 0
  let idleHandle = 0
  let usedIdle = false

  const fire = () => {
    if (cancelled) return
    if (typeof window.requestIdleCallback === 'function') {
      idleHandle = window.requestIdleCallback(callback, { timeout: 2000 })
      usedIdle = true
    } else {
      idleHandle = globalThis.setTimeout(callback, 100) as unknown as number
    }
  }
  const afterLoad = () => {
    if (cancelled) return
    timer = globalThis.setTimeout(fire, delayMs) as unknown as number
  }

  if (document.readyState === 'complete') afterLoad()
  else window.addEventListener('load', afterLoad, { once: true })

  return () => {
    cancelled = true
    window.removeEventListener('load', afterLoad)
    globalThis.clearTimeout(timer)
    if (usedIdle) window.cancelIdleCallback(idleHandle)
    else globalThis.clearTimeout(idleHandle)
  }
}
