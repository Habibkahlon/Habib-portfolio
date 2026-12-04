import { Text } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Color, type Group } from 'three'
import { CameraRig, FOV } from './CameraRig'
import { flyIn } from './entrance'
import { FONT_SANS, FONT_SERIF } from './fonts'
import { measurePieces, type TextPiece } from './measure'

const tokenColor = (name: string): Color => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return new Color(value || 'white')
}

interface MarkProps {
  pieces: TextPiece[]
  width: number
  height: number
  visible: React.RefObject<boolean>
  textColor: Color
  accent: Color
  onReady: () => void
}

/** The closing beat: the name returns, small, and floats. */
function Mark({ pieces, width, height, visible, textColor, accent, onReady }: MarkProps) {
  const root = useRef<Group>(null)
  const groups = useRef<(Group | null)[]>([])
  const synced = useRef(new Set<number>())
  const allSynced = useRef(false)
  const startTime = useRef<number | null>(null)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (allSynced.current && visible.current && startTime.current === null) {
      startTime.current = t
    }
    const elapsed = startTime.current === null ? 0 : t - startTime.current

    pieces.forEach((piece, i) => {
      const g = groups.current[i]
      if (!g) return
      g.visible = startTime.current !== null
      const f = flyIn(elapsed, i + 1)
      const bob = f.progress >= 1 ? Math.sin(t * 0.8 + i * 0.9) * 3 : 0
      g.position.set(piece.cx - width / 2, height / 2 - piece.cy + f.y + bob, f.z)
      g.rotation.set(f.rx, f.ry, 0)
      g.scale.setScalar(f.scale)
    })

    if (root.current) {
      root.current.rotation.y = Math.sin(t * 0.55) * 0.16
      root.current.rotation.x = Math.cos(t * 0.45) * 0.06
    }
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
            color={piece.kind === 'serif' ? accent : textColor}
            sdfGlyphSize={64}
            onSync={() => {
              synced.current.add(i)
              if (!allSynced.current && synced.current.size >= pieces.length) {
                allSynced.current = true
                onReady()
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

function Controller({ visible }: { visible: React.RefObject<boolean> }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!document.hidden && visible.current) invalidate()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [visible, invalidate])
  return null
}

interface ContactMarkProps {
  slot: HTMLElement
  onStatus: (ready: boolean) => void
}

export default function ContactMark({ slot, onStatus }: ContactMarkProps) {
  const [layout, setLayout] = useState<{ pieces: TextPiece[]; width: number; height: number }>({
    pieces: [],
    width: 0,
    height: 0,
  })
  const visible = useRef(false)
  const accent = useMemo(() => tokenColor('--color-accent'), [])
  const textColor = useMemo(() => tokenColor('--color-text'), [])

  useEffect(() => {
    const host = slot.parentElement
    const label = host?.querySelector('.name-mark')
    if (!host || !label) return
    let timer = 0

    const measure = () => {
      const origin = slot.getBoundingClientRect()
      setLayout({
        pieces: measurePieces(label, origin, 'word'),
        width: origin.width,
        height: origin.height,
      })
    }
    const schedule = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(measure, 120)
    }
    void document.fonts.ready.then(measure)
    const resize = new ResizeObserver(schedule)
    resize.observe(host)
    window.addEventListener('resize', schedule)

    // The entrance plays when the mark scrolls into view.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting
      },
      { threshold: 0.35 },
    )
    io.observe(host)
    return () => {
      window.clearTimeout(timer)
      resize.disconnect()
      io.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [slot])

  const ready = layout.pieces.length > 0 && layout.height > 0
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ fov: FOV, position: [0, 0, 600] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (event) => {
          event.preventDefault()
          onStatus(false)
        })
      }}
    >
      <CameraRig />
      <Controller visible={visible} />
      {ready && (
        <Mark
          pieces={layout.pieces}
          width={layout.width}
          height={layout.height}
          visible={visible}
          textColor={textColor}
          accent={accent}
          onReady={() => onStatus(true)}
        />
      )}
    </Canvas>
  )
}
