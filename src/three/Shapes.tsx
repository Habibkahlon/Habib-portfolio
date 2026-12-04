import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  Color,
  EdgesGeometry,
  IcosahedronGeometry,
  OctahedronGeometry,
  TetrahedronGeometry,
  TorusGeometry,
  type BufferGeometry,
  type Group,
} from 'three'

export interface Pointer {
  /** Smoothed pointer (desktop) or idle drift (phones), each in -1..1. */
  x: number
  y: number
}

type Kind = 'ico' | 'octa' | 'tetra' | 'torus'

interface ShapeConfig {
  kind: Kind
  /** Position as a fraction of the canvas, so the layout scales. */
  fx: number
  fy: number
  /** Depth: negative is further away. Different depths drive the parallax. */
  z: number
  size: number
  style: 'wire' | 'glass'
  speed: number
}

/** A few small shapes at different depths, kept to the edges of the hero. */
const SHAPES: ShapeConfig[] = [
  { kind: 'ico', fx: 0.84, fy: 0.2, z: -150, size: 84, style: 'wire', speed: 0.22 },
  { kind: 'octa', fx: 0.92, fy: 0.62, z: 140, size: 54, style: 'glass', speed: 0.3 },
  { kind: 'torus', fx: 0.72, fy: 0.84, z: -280, size: 78, style: 'wire', speed: 0.18 },
  { kind: 'tetra', fx: 0.1, fy: 0.82, z: -200, size: 56, style: 'glass', speed: 0.26 },
  { kind: 'ico', fx: 0.56, fy: 0.09, z: -420, size: 118, style: 'glass', speed: 0.14 },
  { kind: 'octa', fx: 0.05, fy: 0.16, z: 210, size: 34, style: 'wire', speed: 0.34 },
]

/**
 * Phones: the copy fills the width, so the few shapes sit at the edges and in
 * the free space under the text. Smaller and fewer, to keep the draw light.
 */
const PHONE_SHAPES: ShapeConfig[] = [
  { kind: 'ico', fx: 0.86, fy: 0.12, z: -150, size: 54, style: 'wire', speed: 0.22 },
  { kind: 'octa', fx: 0.94, fy: 0.26, z: 120, size: 34, style: 'glass', speed: 0.3 },
  { kind: 'tetra', fx: 0.16, fy: 0.92, z: -150, size: 46, style: 'glass', speed: 0.26 },
  { kind: 'torus', fx: 0.84, fy: 0.965, z: -200, size: 36, style: 'wire', speed: 0.18 },
]

function makeGeometry(kind: Kind): BufferGeometry {
  switch (kind) {
    case 'ico':
      return new IcosahedronGeometry(1, 0)
    case 'octa':
      return new OctahedronGeometry(1, 0)
    case 'tetra':
      return new TetrahedronGeometry(1, 0)
    case 'torus':
      return new TorusGeometry(1, 0.28, 8, 24)
  }
}

interface ShapeProps {
  config: ShapeConfig
  index: number
  width: number
  height: number
  pointer: Pointer
  accent: Color
}

function Shape({ config, index, width, height, pointer, accent }: ShapeProps) {
  const group = useRef<Group>(null)
  const geometry = useMemo(() => makeGeometry(config.kind), [config.kind])
  const edges = useMemo(() => new EdgesGeometry(geometry, 20), [geometry])

  useEffect(
    () => () => {
      geometry.dispose()
      edges.dispose()
    },
    [geometry, edges],
  )

  const baseX = (config.fx - 0.5) * width
  const baseY = (0.5 - config.fy) * height
  // Nearer shapes move more with the pointer, farther ones less.
  const depthFactor = 1 + config.z / 700

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.position.x = baseX + Math.sin(t * 0.32 + index * 1.7) * 16 - pointer.x * 46 * depthFactor
    g.position.y = baseY + Math.cos(t * 0.27 + index * 2.3) * 14 + pointer.y * 30 * depthFactor
    g.position.z = config.z
    g.rotation.x = t * config.speed + index
    g.rotation.y = t * config.speed * 0.8
  })

  const glass = config.style === 'glass'
  return (
    <group ref={group} scale={config.size}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={accent} transparent opacity={glass ? 0.55 : 0.8} />
      </lineSegments>
      {glass && (
        <mesh geometry={geometry}>
          {/* Basic (unlit) material: one fewer big shader to compile, and
              cheaper every frame. The translucent fill reads as glass. */}
          <meshBasicMaterial color={accent} transparent opacity={0.13} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

interface ShapesProps {
  width: number
  height: number
  pointer: Pointer
  accent: Color
}

export function Shapes({ width, height, pointer, accent }: ShapesProps) {
  const list = width < 700 ? PHONE_SHAPES : SHAPES
  return (
    <>
      {list.map((config, i) => (
        <Shape
          key={i}
          config={config}
          index={i}
          width={width}
          height={height}
          pointer={pointer}
          accent={accent}
        />
      ))}
    </>
  )
}
