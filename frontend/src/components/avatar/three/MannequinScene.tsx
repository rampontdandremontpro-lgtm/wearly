import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import type { MannequinSettings } from '../mannequinConfig'
import { ProceduralMannequin } from './ProceduralMannequin'
import { CameraRig } from './CameraRig'
import { fitCenterY, fitDistance, REFERENCE_DISTANCE, REFERENCE_TARGET_Y, type FramingMode } from './constants'

interface Props {
  settings: MannequinSettings
  framing: FramingMode
  rotation: number
  zoom: number
  onRotationChange: (value: number) => void
  onZoomChange: (value: number) => void
}

/**
 * Scène Three.js du mannequin procédural : éclairage studio, repère de hauteur,
 * ombre portée et caméra (cadrage de référence fixe ou ajusté, zoom manuel).
 */
export function MannequinScene({ settings, framing, rotation, zoom, onRotationChange, onZoomChange }: Props) {
  const height = settings.heightCm / 100
  const targetY = framing === 'fit' ? fitCenterY(height) : REFERENCE_TARGET_Y
  const base = framing === 'fit' ? fitDistance(height) : REFERENCE_DISTANCE

  const initialPosition: [number, number, number] = [0, targetY + 0.55, base * 0.95]

  return (
    <Canvas className="h-full w-full" dpr={[1, 2]} camera={{ position: initialPosition, fov: 40 }} gl={{ antialias: true, alpha: true }}>
      {/* Éclairage de studio : hémisphérique douce + clé directionnelle + contre-jour. */}
      <hemisphereLight args={['#fff8ef', '#ddd3c2', 1.05]} />
      <directionalLight position={[3, 4, 3]} intensity={1.9} />
      <directionalLight position={[-2, 1.5, -2]} intensity={0.55} />

      <ProceduralMannequin settings={settings} />
      <ContactShadows position={[0, 0, 0]} opacity={0.22} scale={2.4} blur={2.2} far={2.2} color="#000000" />

      <CameraRig targetY={targetY} base={base} rotation={rotation} zoom={zoom} onRotationChange={onRotationChange} onZoomChange={onZoomChange} />
    </Canvas>
  )
}
