import { useState } from 'react'
import type { MannequinSettings } from './mannequinConfig'
import { Mannequin } from './Mannequin'
import { MannequinScene } from './three/MannequinScene'
import { ThreeErrorBoundary } from './three/ThreeErrorBoundary'
import { useWebGLSupport } from './three/useWebGLSupport'
import type { FramingMode } from './three/constants'

type DisplayMode = '3d' | 'canvas'

interface Props {
  settings: MannequinSettings
  framing: FramingMode
  rotation: number
  zoom: number
  onRotationChange: (value: number) => void
  onZoomChange: (value: number) => void
}

const activeLink = 'inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-wine underline underline-offset-4'
const inactiveLink = 'inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-wine'

/**
 * Aperçu du mannequin : affiche le **mannequin procédural 3D** par défaut, et bascule
 * automatiquement vers l'**aperçu paramétrique** (Canvas 2D) en cas d'absence de WebGL
 * ou d'erreur de rendu. Un sélecteur discret permet de basculer manuellement.
 */
export function MannequinView({ settings, framing, rotation, zoom, onRotationChange, onZoomChange }: Props) {
  const webglSupported = useWebGLSupport()
  const [display, setDisplay] = useState<DisplayMode>('3d')
  const [threeError, setThreeError] = useState<string | null>(null)

  const show3D = display === '3d' && webglSupported && threeError === null

  function select(mode: DisplayMode): void {
    setDisplay(mode)
    if (mode === '3d') setThreeError(null)
  }

  const fallbackMessage = !webglSupported
    ? 'Votre navigateur ne prend pas en charge WebGL.'
    : threeError
      ? 'Le mannequin 3D n\u2019a pas pu être affiché.'
      : null

  return (
    <div>
      <div className="grid h-[370px] place-items-center overflow-hidden bg-linen sm:h-[520px]">
        {show3D ? (
          <ThreeErrorBoundary onError={(message) => setThreeError(message)}>
            <MannequinScene
              settings={settings}
              framing={framing}
              rotation={rotation}
              zoom={zoom}
              onRotationChange={onRotationChange}
              onZoomChange={onZoomChange}
            />
          </ThreeErrorBoundary>
        ) : (
          <Mannequin settings={settings} rotation={rotation} zoom={zoom} />
        )}
      </div>

      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-t border-beige px-4 py-2">
        <div className="flex items-center gap-3" role="group" aria-label="Type d'aperçu">
          <button type="button" aria-pressed={display === '3d'} className={display === '3d' ? activeLink : inactiveLink} onClick={() => select('3d')}>
            Mannequin 3D
          </button>
          <button type="button" aria-pressed={display === 'canvas'} className={display === 'canvas' ? activeLink : inactiveLink} onClick={() => select('canvas')}>
            Aperçu paramétrique
          </button>
        </div>
        {fallbackMessage && (
          <p className="text-sm text-muted" role="status">
            {fallbackMessage}
          </p>
        )}
      </div>
    </div>
  )
}
