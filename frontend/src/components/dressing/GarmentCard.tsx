import { Link } from 'react-router-dom'
import type { ClothingPresenter } from '../../types'
import { Photo } from '../ui/Photo'
import { IconButton } from '../ui/IconButton'
import { Icon } from '../ui/Icon'
import { textLink } from '../ui/classes'
import { ColorDots } from './ColorDots'

export function GarmentCard({
  item,
  categoryName,
  brandName,
  onToggleFavorite,
  onRemove,
}: {
  item: ClothingPresenter
  categoryName: string
  brandName?: string
  onToggleFavorite?: () => void
  onRemove?: () => void
}) {
  const meta = [brandName || categoryName, item.size].filter(Boolean).join(' · ')
  return (
    <article className="group min-w-0 border border-beige bg-paper">
      <div className="relative aspect-[1.23] overflow-hidden bg-linen">
        <Link className="block size-full focus-visible:outline-offset-[-4px]" to={`/dressing/${item.id}`} aria-label={`Consulter ${item.name}`}>
          <Photo src={item.imageUrl} alt={item.name} className="transition-transform duration-500 group-hover:scale-[1.035]" />
        </Link>
        {onToggleFavorite && (
          <div className="absolute top-2.5 right-2.5">
            <IconButton
              label={`${item.isFavorite ? 'Retirer des' : 'Ajouter aux'} favoris : ${item.name}`}
              icon="heart"
              onClick={onToggleFavorite}
              pressed={item.isFavorite}
            />
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4">
        {meta && <p className="break-words text-sm text-muted">{meta}</p>}
        <Link to={`/dressing/${item.id}`} className="inline-flex min-h-11 items-center break-words font-serif text-[21px] leading-tight hover:text-wine">
          {item.name}
        </Link>
        <ColorDots values={item.colors} />
      </div>

      {onRemove && (
        <div className="flex flex-wrap items-center justify-between border-t border-beige px-2.5 sm:px-3.5">
          <Link to={`/dressing/${item.id}`} className={textLink}>
            <Icon name="edit" className="size-4" /> Modifier
          </Link>
          <IconButton label={`Supprimer ${item.name}`} icon="trash" onClick={onRemove} />
        </div>
      )}
    </article>
  )
}
