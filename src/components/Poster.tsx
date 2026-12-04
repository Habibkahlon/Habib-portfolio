import { useMemo } from 'react'
import { ICO_FACES, ICO_VERTICES } from '../three/geometry'

type Vec3 = [number, number, number]
type Edge = [number, number]

interface Solid {
  vertices: Vec3[]
  edges: Edge[]
}

function edgesFromFaces(faces: [number, number, number][]): Edge[] {
  const seen = new Set<string>()
  const edges: Edge[] = []
  for (const [a, b, c] of faces) {
    for (const [p, q] of [[a, b], [b, c], [c, a]] as Edge[]) {
      const key = p < q ? `${p}-${q}` : `${q}-${p}`
      if (!seen.has(key)) {
        seen.add(key)
        edges.push([p, q])
      }
    }
  }
  return edges
}

const ICO: Solid = { vertices: ICO_VERTICES, edges: edgesFromFaces(ICO_FACES) }

const OCTA: Solid = {
  vertices: [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ],
  edges: [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [2, 5], [3, 4], [3, 5],
  ],
}

const k = 1 / Math.sqrt(3)
const TETRA: Solid = {
  vertices: [
    [k, k, k],
    [k, -k, -k],
    [-k, k, -k],
    [-k, -k, k],
  ],
  edges: [
    [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3],
  ],
}

function project([x, y, z]: Vec3, ay: number, ax: number): [number, number] {
  const x1 = x * Math.cos(ay) + z * Math.sin(ay)
  const z1 = -x * Math.sin(ay) + z * Math.cos(ay)
  const y2 = y * Math.cos(ax) - z1 * Math.sin(ax)
  return [x1, y2]
}

function pathFor(solid: Solid, ay: number, ax: number): string {
  const pts = solid.vertices.map((v) => project(v, ay, ax))
  return solid.edges
    .map(([a, b]) => `M${pts[a][0].toFixed(3)} ${pts[a][1].toFixed(3)}L${pts[b][0].toFixed(3)} ${pts[b][1].toFixed(3)}`)
    .join('')
}

interface PosterShape {
  /** Position as a percentage of the hero, matching the 3D layout. */
  left: number
  top: number
  /** Size in px. */
  size: number
  solid: Solid | 'torus'
  ay: number
  ax: number
  /** Faded shapes read as "further away". */
  opacity: number
  /** Phone placement, matching the 3D phone layout. Omitted = hidden on phones. */
  phone?: { left: number; top: number; size: number }
}

const SHAPES: PosterShape[] = [
  { left: 84, top: 20, size: 168, solid: ICO, ay: 0.5, ax: 0.4, opacity: 0.8, phone: { left: 86, top: 12, size: 108 } },
  { left: 92, top: 62, size: 108, solid: OCTA, ay: 0.7, ax: 0.5, opacity: 0.7, phone: { left: 94, top: 26, size: 68 } },
  { left: 72, top: 84, size: 156, solid: 'torus', ay: 0, ax: 0, opacity: 0.55, phone: { left: 84, top: 96.5, size: 72 } },
  { left: 10, top: 82, size: 112, solid: TETRA, ay: 0.4, ax: 0.6, opacity: 0.6, phone: { left: 16, top: 92, size: 92 } },
  { left: 56, top: 9, size: 236, solid: ICO, ay: 1.1, ax: 0.3, opacity: 0.3 },
  { left: 5, top: 16, size: 68, solid: OCTA, ay: 0.3, ax: 0.8, opacity: 0.8 },
]

/**
 * Static stand-in for the floating shapes. Visible before the 3D loads, and
 * instead of it under reduced motion, without WebGL, or on weak devices.
 * Purely decorative; colors come from CSS classes and tokens.
 */
export function HeroPoster() {
  const shapes = useMemo(
    () =>
      SHAPES.map((shape) => ({
        ...shape,
        d: shape.solid === 'torus' ? '' : pathFor(shape.solid, shape.ay, shape.ax),
      })),
    [],
  )

  return (
    <div className="hero-poster" aria-hidden="true">
      {shapes.map((shape, i) => (
        <svg
          key={i}
          className="hero-poster__shape"
          viewBox="-1.3 -1.3 2.6 2.6"
          style={
            {
              '--l': `${shape.left}%`,
              '--t': `${shape.top}%`,
              '--s': `${shape.size}px`,
              '--pl': `${shape.phone?.left ?? shape.left}%`,
              '--pt': `${shape.phone?.top ?? shape.top}%`,
              '--ps': `${shape.phone?.size ?? shape.size}px`,
              '--pshow': shape.phone ? 'block' : 'none',
              opacity: shape.opacity,
            } as React.CSSProperties
          }
          focusable="false"
        >
          {shape.solid === 'torus' ? (
            <>
              <ellipse cx="0" cy="0" rx="1.15" ry="0.5" />
              <ellipse cx="0" cy="0" rx="0.62" ry="0.2" />
            </>
          ) : (
            <path d={shape.d} />
          )}
        </svg>
      ))}
    </div>
  )
}
