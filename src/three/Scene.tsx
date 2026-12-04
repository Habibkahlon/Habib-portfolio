import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Color,
  EdgesGeometry,
  IcosahedronGeometry,
  type Group,
  type MeshStandardMaterial,
} from 'three'
import { measureStage } from './stageLayout'

/** Mutable values shared between the layout loop and the render loop. */
interface Shared {
  fill: number
  visible: boolean
  leanX: number
  leanY: number
}

const smooth = (t: number) => t * t * (3 - 2 * t)

function readAccent(): Color {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-accent')
    .trim()
  return new Color(value || 'white')
}

/** The icosahedron: a blueprint of edges that fills in to a solid. */
function Icosahedron({ shared }: { shared: Shared }) {
  const group = useRef<Group>(null)
  const solid = useRef<MeshStandardMaterial>(null)
  const geometry = useMemo(() => new IcosahedronGeometry(1, 0), [])
  const edges = useMemo(() => new EdgesGeometry(geometry), [geometry])
  const accent = useMemo(() => readAccent(), [])
  const shade = useMemo(() => accent.clone().multiplyScalar(0.82), [accent])
  const glow = useMemo(() => accent.clone().multiplyScalar(0.07), [accent])
  const fillNow = useRef(0)

  useEffect(
    () => () => {
      geometry.dispose()
      edges.dispose()
    },
    [geometry, edges],
  )

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const g = group.current
    if (!g) return

    // Slow turn, plus a small lean toward the pointer on desktop.
    g.rotation.y += dt * 0.28
    g.rotation.x += (0.35 + shared.leanY * 0.3 - g.rotation.x) * Math.min(1, dt * 3)
    g.rotation.z += (shared.leanX * -0.18 - g.rotation.z) * Math.min(1, dt * 3)

    fillNow.current += (shared.fill - fillNow.current) * Math.min(1, dt * 6)
    const material = solid.current
    if (material) {
      const f = smooth(fillNow.current)
      material.opacity = f
      material.depthWrite = f > 0.98
      material.visible = f > 0.004
    }
    const s = 0.94 + smooth(fillNow.current) * 0.06
    g.scale.setScalar(s)
  })

  return (
    <group ref={group}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={accent} />
      </lineSegments>
      <mesh geometry={geometry} scale={0.996}>
        <meshStandardMaterial
          ref={solid}
          color={shade}
          emissive={glow}
          roughness={0.5}
          metalness={0.15}
          flatShading
          transparent
          opacity={0}
        />
      </mesh>
    </group>
  )
}

interface ControllerProps {
  shared: Shared
  wrapper: React.RefObject<HTMLDivElement | null>
  canvasSize: number
}

/**
 * One loop: position the canvas over the current anchor, update the shared
 * values, and only ask for a render while the object is on screen and the tab
 * is visible. Off screen or in a hidden tab, nothing renders.
 */
function Controller({ shared, wrapper, canvasSize }: ControllerProps) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    let raf = 0
    let running = true
    const objectShare = 0.75 // the object fills about 75% of the canvas
    const wide = window.matchMedia('(min-width: 1024px)')

    const tick = () => {
      if (!running) return
      raf = requestAnimationFrame(tick)
      if (document.hidden) return
      const frame = measureStage(wide.matches)
      shared.fill = frame.fill
      shared.visible = frame.visible
      const el = wrapper.current
      if (el) {
        const scale = frame.d / (canvasSize * objectShare)
        el.style.transform = `translate3d(${frame.cx - canvasSize / 2}px, ${frame.cy - canvasSize / 2}px, 0) scale(${scale})`
      }
      if (frame.visible) invalidate()
    }
    raf = requestAnimationFrame(tick)
    return () => {
      running = false
      cancelAnimationFrame(raf)
    }
  }, [shared, wrapper, canvasSize, invalidate])

  return null
}

interface SceneProps {
  /** Called once the first frame is on screen, or false if WebGL is lost. */
  onStatus: (ready: boolean) => void
}

export default function Scene({ onStatus }: SceneProps) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [shared] = useState<Shared>(() => ({
    fill: 0,
    visible: true,
    leanX: 0,
    leanY: 0,
  }))
  const canvasSize = useMemo(
    () => (window.matchMedia('(min-width: 1024px)').matches ? 560 : 360),
    [],
  )

  // Pointer lean: fine pointers only (never on touch screens).
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const onMove = (event: PointerEvent) => {
      shared.leanX = (event.clientX / window.innerWidth) * 2 - 1
      shared.leanY = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [shared])

  return (
    <div
      ref={wrapper}
      className="stage-canvas"
      style={{ width: canvasSize, height: canvasSize }}
      aria-hidden="true"
    >
      <Canvas
        frameloop="demand"
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 4.2], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault()
            onStatus(false)
          })
          requestAnimationFrame(() => requestAnimationFrame(() => onStatus(true)))
        }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[3, 4, 5]} intensity={2.4} />
        <directionalLight position={[-4, -2, -3]} intensity={0.6} />
        <Icosahedron shared={shared} />
        <Controller shared={shared} wrapper={wrapper} canvasSize={canvasSize} />
      </Canvas>
    </div>
  )
}
