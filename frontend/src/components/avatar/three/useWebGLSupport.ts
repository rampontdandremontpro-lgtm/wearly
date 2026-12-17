import { useState } from 'react'

/** Vérifie une seule fois (au premier rendu) la disponibilité de WebGL. */
function checkWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Indique si le navigateur supporte WebGL (requis pour le mannequin 3D).
 * En cas de non-support, l'interface bascule vers l'aperçu Canvas 2D.
 */
export function useWebGLSupport(): boolean {
  const [supported] = useState(checkWebGL)
  return supported
}
