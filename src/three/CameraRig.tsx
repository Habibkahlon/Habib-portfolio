import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

export const FOV = 35

/** Sizes the camera so one world unit is one CSS pixel at the text plane. */
export function CameraRig() {
  const camera = useThree((s) => s.camera)
  const height = useThree((s) => s.size.height)
  useEffect(() => {
    const z = height / 2 / Math.tan((FOV * Math.PI) / 360)
    // Setting up the camera object three.js owns is the normal R3F pattern.
    // oxlint-disable-next-line react/immutability
    camera.position.set(0, 0, z)
    camera.near = 10
    camera.far = z + 1500
    camera.updateProjectionMatrix()
  }, [camera, height])
  return null
}
