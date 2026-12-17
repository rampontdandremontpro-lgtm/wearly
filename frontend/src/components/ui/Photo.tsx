import { useState } from 'react'
import { Icon } from './Icon'

/** Image avec repli élégant si le fichier est indisponible. */
export function Photo({ src, alt, className = '', eager = false }: { src?: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState('')
  if (src && failed !== src) {
    return (
      <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(src)} className={`block size-full object-cover ${className}`} />
    )
  }
  return (
    <div role="img" aria-label={`${alt} : image indisponible`} className={`grid size-full min-h-16 place-content-center justify-items-center gap-2 bg-linen px-2 text-center text-sm text-muted ${className}`}>
      <Icon name="hanger" />
      <span>Image indisponible</span>
    </div>
  )
}
