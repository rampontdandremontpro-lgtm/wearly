import { useEffect, useMemo } from 'react'
import type { MannequinSettings } from '../mannequinConfig'
import { buildMannequinGeometry } from './buildMannequinGeometry'

/**
 * Mannequin procédural 3D : un maillage lisse reconstruit à partir des réglages
 * (silhouette, morphologie, mensurations). La couleur de peau pilote le matériau
 * (sans reconstruire la géométrie) ; un changement de forme reconstruit le maillage.
 */
export function ProceduralMannequin({ settings }: { settings: MannequinSettings }) {
  const { baseModel, morphology, heightCm, weightKg, chestCm, waistCm, hipCm, skinColor } = settings

  const geometry = useMemo(
    () => buildMannequinGeometry({ baseModel, morphology, heightCm, weightKg, chestCm, waistCm, hipCm }),
    [baseModel, morphology, heightCm, weightKg, chestCm, waistCm, hipCm],
  )

  // Libère les buffers GPU de l'ancienne géométrie à chaque reconstruction / démontage.
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={skinColor} roughness={0.62} metalness={0} />
    </mesh>
  )
}
