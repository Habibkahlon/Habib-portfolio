import { createPortal } from 'react-dom'
import ContactMark from './ContactMark'
import HeroScene from './HeroScene'

interface ScenesProps {
  heroSlot: HTMLElement | null
  markSlot: HTMLElement | null
  onHero: (ready: boolean) => void
  onMark: (ready: boolean) => void
  force: boolean
}

/** Both canvases live in one lazy chunk and render into slots in the page. */
export default function Scenes({ heroSlot, markSlot, onHero, onMark, force }: ScenesProps) {
  return (
    <>
      {heroSlot && createPortal(<HeroScene slot={heroSlot} onStatus={onHero} force={force} />, heroSlot)}
      {markSlot && createPortal(<ContactMark slot={markSlot} onStatus={onMark} />, markSlot)}
    </>
  )
}
