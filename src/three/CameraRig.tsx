import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'

export const FOV = 35

/** Sizes the camera so one world unit is one CSS pixel at the text plane. */
export function CameraRig() {
  const get = useThree((s) => s.get)
  const height = useThree((s) => s.size.height)
  useEffect(() => {
    // Read the camera from the store inside the effect: it is a three.js
    // object that R3F expects us to configure imperatively.
    const camera = get().camera
    const z = height / 2 / Math.tan((FOV * Math.PI) / 360)
    camera.position.set(0, 0, z)
    camera.near = 10
    camera.far = z + 1500
    camera.updateProjectionMatrix()
  }, [get, height])
  return null
}
