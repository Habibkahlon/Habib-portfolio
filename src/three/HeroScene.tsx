import { Text } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Color, type Group } from 'three'
import { CameraRig, FOV } from './CameraRig'
import { flyIn } from './entrance'
import { FONT_SANS, FONT_SERIF } from './fonts'
import { measurePieces, type TextPiece } from './measure'
import { Shapes, type Pointer } from './Shapes'

/** Median frame time (ms) above which we give up on 3D and show the poster. */
const SLOW_FRAME_MS = 40
const SAMPLE_FRAMES = 40
/** Fine vertical alignment of the 3D glyph against the measured DOM glyph. */
const Y_NUDGE = 0.0

const tokenColor = (name: string): Color => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return new Color(value || 'white')
}

interface Shared {
  pointer: Pointer
  target: Pointer
  visible: boolean
  fine: boolean
}

interface LettersProps {
  pieces: TextPiece[]
  width: number
  height: number
  shared: Shared
  textColor: Color
  accent: Color
  onAllSynced: () => void
  onSlow: () => void
  force: boolean
}

/** One 3D glyph per measured letter, flying in once and then floating. */
function Letters({
  pieces,
  width,
  height,
  shared,
  textColor,
  accent,
  onAllSynced,
  onSlow,
  force,
}: LettersProps) {
  const root = useRef<Group>(null)
  const groups = useRef<(Group | null)[]>([])
  const synced = useRef(new Set<number>())
  const started = useRef(false)
  const startTime = useRef<number | null>(null)
  const samples = useRef<number[]>([])
  const lastFrame = useRef(0)
  const reportedSlow = useRef(false)
  const total = pieces.length

  useFrame(({ clock }) => {
    const rootGroup = root.current
    if (!rootGroup) return
    const now = performance.now()

    if (started.current && startTime.current === null) {
      startTime.current = clock.elapsedTime
      // The HTML name hands over to the 3D letters on this exact frame.
      onAllSynced()
    }
    const elapsed = startTime.current === null ? 0 : clock.elapsedTime - startTime.current
    const t = clock.elapsedTime

    // Frame-time guard: if the device can't keep up, hand over to the poster.
    if (startTime.current !== null && !force && !reportedSlow.current) {
      if (lastFrame.current) samples.current.push(now - lastFrame.current)
      if (samples.current.length >= SAMPLE_FRAMES) {
        const sorted = [...samples.current].sort((a, b) => a - b)
        if (sorted[Math.floor(sorted.length / 2)] > SLOW_FRAME_MS) {
          reportedSlow.current = true
          onSlow()
        }
        samples.current = []
      }
    }
    lastFrame.current = now

    pieces.forEach((piece, i) => {
      const g = groups.current[i]
      if (!g) return
      g.visible = startTime.current !== null
      const f = flyIn(elapsed, i)
      const baseX = piece.cx - width / 2
      const baseY = height / 2 - piece.cy
      const bob = f.progress >= 1 ? Math.sin(t * 0.9 + i * 0.55) * 2.4 : 0
      g.position.set(baseX, baseY + f.y + bob, f.z)
      g.rotation.set(f.rx, f.ry, 0)
      g.scale.setScalar(f.scale)
    })

    // Subtle parallax on the whole name (the shapes move more).
    rootGroup.position.x = -shared.pointer.x * 7
    rootGroup.position.y = shared.pointer.y * 5
    rootGroup.rotation.y = shared.pointer.x * 0.03
    rootGroup.rotation.x = -shared.pointer.y * 0.02
  })

  return (
    <group ref={root}>
      {pieces.map((piece, i) => (
        <group
          key={i}
          ref={(el) => {
            groups.current[i] = el
          }}
          visible={false}
        >
          <Text
            font={piece.kind === 'serif' ? FONT_SERIF : FONT_SANS}
            fontSize={piece.size}
            anchorX="center"
            anchorY="middle"
            position={[0, -piece.size * Y_NUDGE, 0]}
            color={piece.kind === 'serif' ? accent : textColor}
            sdfGlyphSize={128}
            onSync={() => {
              synced.current.add(i)
              if (!started.current && synced.current.size >= total) {
                started.current = true
              }
            }}
          >
            {piece.text}
          </Text>
        </group>
      ))}
    </group>
  )
}

/** Drives pointer smoothing and requests frames only while visible. */
function Controller({ shared }: { shared: Shared }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (document.hidden || !shared.visible) {
        last = now
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      // Desktop follows the pointer; phones get a gentle idle drift.
      const targetX = shared.fine ? shared.target.x : Math.sin(t * 0.45) * 0.7
      const targetY = shared.fine ? shared.target.y : Math.cos(t * 0.36) * 0.55
      shared.pointer.x += (targetX - shared.pointer.x) * Math.min(1, dt * 4)
      shared.pointer.y += (targetY - shared.pointer.y) * Math.min(1, dt * 4)
      invalidate()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [shared, invalidate])
  return null
}

interface HeroSceneProps {
  slot: HTMLElement
  /** True once every letter is on screen; false if 3D is lost or too slow. */
  onStatus: (ready: boolean) => void
  /** Skip the frame-time guard (used for testing). */
  force: boolean
}

export default function HeroScene({ slot, onStatus, force }: HeroSceneProps) {
  const [layout, setLayout] = useState<{ pieces: TextPiece[]; width: number; height: number }>({
    pieces: [],
    width: 0,
    height: 0,
  })
  const accent = useMemo(() => tokenColor('--color-accent'), [])
  const textColor = useMemo(() => tokenColor('--color-text'), [])
  const [shared] = useState<Shared>(() => ({
    pointer: { x: 0, y: 0 },
    target: { x: 0, y: 0 },
    visible: true,
    fine: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  }))

  // Full-bleed canvas behind the hero, and the measured positions of the name.
  useEffect(() => {
    const section = slot.parentElement
    const heading = section?.querySelector('.intro__name')
    if (!section || !heading) return
    let timer = 0

    const measure = () => {
      const sectionRect = section.getBoundingClientRect()
      const width = document.documentElement.clientWidth
      slot.style.left = `${-sectionRect.left}px`
      slot.style.width = `${width}px`
      const origin = slot.getBoundingClientRect()
      setLayout({
        pieces: measurePieces(heading, origin, 'letter'),
        width,
        height: origin.height,
      })
    }
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(measure, 120)
    }

    void document.fonts.ready.then(measure)
    const observer = new ResizeObserver(schedule)
    observer.observe(section)
    window.addEventListener('resize', schedule)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [slot])

  // Pointer parallax (fine pointers only) and visibility tracking.
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      shared.target.x = (event.clientX / window.innerWidth) * 2 - 1
      shared.target.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    if (shared.fine) window.addEventListener('pointermove', onMove, { passive: true })
    const section = slot.parentElement
    const io = new IntersectionObserver(([entry]) => {
      shared.visible = entry.isIntersecting
    })
    if (section) io.observe(section)
    return () => {
      window.removeEventListener('pointermove', onMove)
      io.disconnect()
    }
  }, [shared, slot])

  const ready = layout.pieces.length > 0 && layout.height > 0
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ fov: FOV, position: [0, 0, 1000] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault()
          onStatus(false)
        })
      }}
    >
      <CameraRig />
      <Controller shared={shared} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[300, 400, 500]} intensity={2.2} />
      <directionalLight position={[-400, -200, -300]} intensity={0.5} />
      {ready && (
        <>
          <Shapes
            width={layout.width}
            height={layout.height}
            pointer={shared.pointer}
            accent={accent}
          />
          <Letters
            pieces={layout.pieces}
            width={layout.width}
            height={layout.height}
            shared={shared}
            textColor={textColor}
            accent={accent}
            onAllSynced={() => onStatus(true)}
            onSlow={() => onStatus(false)}
            force={force}
          />
        </>
      )}
    </Canvas>
  )
}
