import type { ClothingPresenter } from '../../types'
import { Photo } from '../ui/Photo'
import { Icon } from '../ui/Icon'

/**
 * Aperçu visuel d'une tenue : une grille composée des images des vêtements.
 * Sans photo de tenue, on compose élégamment à partir des pièces associées.
 */
export function Composition({ clothes, title }: { clothes: ClothingPresenter[]; title: string }) {
  if (!clothes.length) {
    return (
      <div className="grid size-full place-content-center justify-items-center gap-2 bg-linen px-4 text-center text-muted">
        <Icon name="hanger" />
        <span>Aucune pièce dans cette tenue</span>
      </div>
    )
  }
  return (
    <div className={`grid size-full auto-rows-fr ${clothes.length > 1 ? 'grid-cols-2' : 'grid-cols-1'} gap-1 overflow-hidden bg-linen p-1`}>
      {clothes.map((item) => (
        <div key={item.id} className="min-h-0 overflow-hidden">
          <Photo src={item.imageUrl} alt={`${title} : ${item.name}`} />
        </div>
      ))}
    </div>
  )
}
