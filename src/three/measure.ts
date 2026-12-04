/**
 * The HTML name is the source of truth for layout. We measure where the
 * browser actually put each letter (or word) and place 3D text there, so the
 * 3D version lines up with the real text and never causes layout shift.
 */
export interface TextPiece {
  text: string
  /** Centre of the piece, in CSS pixels, relative to the canvas origin. */
  cx: number
  cy: number
  width: number
  size: number
  kind: 'sans' | 'serif'
}

type Unit = 'letter' | 'word'

export function measurePieces(root: Element, origin: DOMRect, unit: Unit): TextPiece[] {
  const pieces: TextPiece[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = document.createRange()

  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    const parent = node.parentElement
    if (!parent) continue
    const size = parseFloat(getComputedStyle(parent).fontSize)
    const kind = parent.closest('.accent-word') ? 'serif' : 'sans'
    const value = node.textContent ?? ''

    const spans: [number, number][] = []
    if (unit === 'letter') {
      for (let i = 0; i < value.length; i++) if (!/\s/.test(value[i])) spans.push([i, i + 1])
    } else {
      for (const m of value.matchAll(/\S+/g)) spans.push([m.index, m.index + m[0].length])
    }

    for (const [start, end] of spans) {
      range.setStart(node, start)
      range.setEnd(node, end)
      const r = range.getBoundingClientRect()
      if (r.width === 0) continue
      pieces.push({
        text: value.slice(start, end),
        cx: r.left - origin.left + r.width / 2,
        cy: r.top - origin.top + r.height / 2,
        width: r.width,
        size,
        kind,
      })
    }
  }
  return pieces
}
