import { Component, type ReactNode } from 'react'

interface Props {
  /** Notifie le parent de l'erreur (message lisible) afin de basculer vers le Canvas 2D. */
  onError: (message: string) => void
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * Garde-fou React autour de la scène Three.js.
 * Capture les erreurs de rendu, de chargement GLB ou de contexte WebGL afin de
 * ne jamais rendre la page Avatar inutilisable (bascule vers le Canvas 2D).
 */
export class ThreeErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: unknown): void {
    this.props.onError(error instanceof Error ? error.message : 'Erreur de rendu 3D')
  }

  render(): ReactNode {
    return this.state.hasError ? null : this.props.children
  }
}
