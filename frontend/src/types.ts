/**
 * Ré-exporte les contrats partagés (shared/) pour le frontend.
 * `export type *` est purement typage : rien n'est inclus dans le bundle.
 */
export type * from '../../shared'
