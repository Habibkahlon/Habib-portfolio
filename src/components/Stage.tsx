import { Poster } from './Poster'

interface StageProps {
  /** Which anchor this is. The 3D object travels between these boxes. */
  name: 'hero' | 'work' | 'contact'
  variant: 'wireframe' | 'solid'
}

/**
 * A reserved, empty box that the 3D object is positioned over. Until the
 * object loads (and whenever it is switched off) it holds a static poster, so
 * the layout never shifts and nothing depends on WebGL.
 */
export function Stage({ name, variant }: StageProps) {
  return (
    <div className={`stage stage--${name}`} data-stage={name} aria-hidden="true">
      <Poster variant={variant} />
    </div>
  )
}
