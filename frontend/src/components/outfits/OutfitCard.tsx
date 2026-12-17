import { Link } from 'react-router-dom'
import type { OutfitPresenter } from '../../types'
import { Composition } from './Composition'
import { IconButton } from '../ui/IconButton'
import { Icon } from '../ui/Icon'
import { textLink } from '../ui/classes'

export function OutfitCard({ outfit, onRemove }: { outfit: OutfitPresenter; onRemove?: () => void }) {
  return (
    <article className="group min-w-0 border border-beige bg-paper">
      <Link
        to={`/tenues/vue/${outfit.id}`}
        aria-label={`Voir la tenue ${outfit.name}`}
        className="block aspect-[1.65] overflow-hidden focus-visible:outline-offset-[-4px]"
      >
        <div className="size-full transition-transform duration-500 group-hover:scale-[1.035]">
          <Composition clothes={outfit.clothes} title={outfit.name} />
        </div>
      </Link>

      <div className="p-4 sm:p-5">
        <Link to={`/tenues/vue/${outfit.id}`} className="inline-flex min-h-11 items-center break-words font-serif text-2xl leading-tight hover:text-wine">
          {outfit.name}
        </Link>
        <p className="line-clamp-2 min-h-13 min-w-0 break-words leading-relaxed text-muted [overflow-wrap:anywhere]">
          {outfit.description || `${outfit.clothes.length} pièce${outfit.clothes.length === 1 ? '' : 's'}`}
        </p>
        {onRemove && (
          <div className="mt-3 flex flex-wrap justify-between gap-1 border-t border-beige pt-2">
            <Link className={textLink} to={`/tenues/${outfit.id}`}>
              <Icon name="edit" className="size-4" /> Modifier
            </Link>
            <IconButton label={`Supprimer ${outfit.name}`} icon="trash" onClick={onRemove} />
          </div>
        )}
      </div>
    </article>
  )
}
