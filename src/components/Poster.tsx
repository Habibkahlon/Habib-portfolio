import { useMemo } from 'react'
import { ICO_FACES, ICO_VERTICES } from '../three/geometry'

interface PosterProps {
  /** `wireframe` is the blueprint; `solid` is the finished object. */
  variant: 'wireframe' | 'solid'
}

type Vec3 = [number, number, number]

const SIZE = 200
const R = 96

function rotate([x, y, z]: Vec3, ay: number, ax: number): Vec3 {
  const x1 = x * Math.cos(ay) + z * Math.sin(ay)
  const z1 = -x * Math.sin(ay) + z * Math.cos(ay)
  const y2 = y * Math.cos(ax) - z1 * Math.sin(ax)
  const z2 = y * Math.sin(ax) + z1 * Math.cos(ax)
  return [x1, y2, z2]
}

/**
 * Static icosahedron drawn as inline SVG. This is what visitors see before
 * the 3D object loads, and instead of it under reduced motion, without
 * WebGL, or on weak devices. Colors come from CSS classes and tokens.
 */
export function Poster({ variant }: PosterProps) {
  const faces = useMemo(() => {
    const rotated = ICO_VERTICES.map((v) => rotate(v, 0.55, 0.42))
    const light: Vec3 = [-0.45, -0.6, 0.66]
    return ICO_FACES.map(([a, b, c]) => {
      const [p, q, r] = [rotated[a], rotated[b], rotated[c]]
      const points = [p, q, r]
        .map(([x, y]) => `${(SIZE / 2 + x * R).toFixed(1)},${(SIZE / 2 + y * R).toFixed(1)}`)
        .join(' ')
      // Face normal for facing and a simple lambert shade.
      const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]
      const v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]
      let n: Vec3 = [
        u[1] * v[2] - u[2] * v[1],
        u[2] * v[0] - u[0] * v[2],
        u[0] * v[1] - u[1] * v[0],
      ]
      const len = Math.hypot(...n) || 1
      n = [n[0] / len, n[1] / len, n[2] / len]
      const centroidZ = (p[2] + q[2] + r[2]) / 3
      // Orient the normal away from the center of the shape.
      const sign = n[2] * centroidZ >= 0 ? 1 : -1
      const facing = n[2] * sign
      const lambert = Math.max(0, (n[0] * light[0] + n[1] * light[1] + n[2] * light[2]) * sign)
      return { points, front: facing > 0, shade: 0.18 + lambert * 0.6, depth: centroidZ }
    }).sort((a, b) => a.depth - b.depth)
  }, [])

  return (
    <svg
      className={`poster poster--${variant}`}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      aria-hidden="true"
      focusable="false"
    >
      {faces.map((face, i) => (
        <polygon
          key={i}
          points={face.points}
          className={face.front ? 'poster__face' : 'poster__face poster__face--back'}
          style={variant === 'solid' && face.front ? { fillOpacity: face.shade } : undefined}
        />
      ))}
    </svg>
  )
}
