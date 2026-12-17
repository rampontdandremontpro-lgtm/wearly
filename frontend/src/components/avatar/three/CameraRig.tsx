import { useEffect, useRef, type ComponentRef } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { distanceToZoom, zoomToDistance } from './constants'

interface Props {
  /** Cible verticale de la caméra (mètres). */
  targetY: number
  /** Distance caméra de base à 100 % de zoom (mètres). */
  base: number
  rotation: number
  zoom: number
  onRotationChange: (value: number) => void
  onZoomChange: (value: number) => void
}

/**
 * Synchronise les curseurs (rotation / zoom) avec `OrbitControls`.
 * La cible et la distance de base sont fournies par le cadrage (référence ou ajusté) :
 * aucune mise à l'échelle automatique liée à la taille ne masque les variations.
 */
export function CameraRig({ targetY, base, rotation, zoom, onRotationChange, onZoomChange }: Props) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const camera = useThree((state) => state.camera)

  // Curseur « rotation » → azimut.
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const target = (rotation * Math.PI) / 180
    if (Math.abs(controls.getAzimuthalAngle() - target) > 0.01) {
      controls.setAzimuthalAngle(target)
      controls.update()
    }
  }, [rotation])

  // Curseur « zoom » → distance caméra.
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const target = zoomToDistance(zoom, base)
    if (Math.abs(controls.getDistance() - target) > 0.01) {
      const direction = camera.position.clone().sub(controls.target).normalize()
      camera.position.copy(controls.target).addScaledVector(direction, target)
      controls.update()
    }
  }, [zoom, base, camera])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      target={[0, targetY, 0]}
      minPolarAngle={Math.PI * 0.35}
      maxPolarAngle={Math.PI * 0.62}
      minDistance={zoomToDistance(128, base)}
      maxDistance={zoomToDistance(65, base)}
      onEnd={() => {
        const controls = controlsRef.current
        if (!controls) return
        const degrees = Math.round((controls.getAzimuthalAngle() * 180) / Math.PI)
        if (degrees !== rotation) onRotationChange(degrees)
        const newZoom = distanceToZoom(controls.getDistance(), base)
        if (newZoom !== zoom) onZoomChange(newZoom)
      }}
    />
  )
}
