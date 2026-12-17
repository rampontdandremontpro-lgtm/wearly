import { useId, useLayoutEffect, useRef, useState } from 'react'
import { textLink } from '../ui/classes'

/**
 * Description d'une tenue : texte plié sur quelques lignes par défaut,
 * avec bouton « Lire la suite » / « Réduire » si le contenu déborde.
 * Les chaînes extrêmement longues (sans espaces) sont coupées proprement.
 */
export function OutfitDescription({ description }: { description: string }) {
  const contentId = useId()
  const ref = useRef<HTMLParagraphElement>(null)
  const [expandable, setExpandable] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      setExpandable((prev) => prev || el.scrollHeight - el.clientHeight > 1)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [description])

  return (
    <div className="mb-6 border border-beige bg-paper p-4 sm:p-5">
      <p
        id={contentId}
        ref={ref}
        className={`min-w-0 break-words whitespace-pre-wrap leading-relaxed text-muted [overflow-wrap:anywhere] ${expanded ? 'max-h-80 overflow-y-auto pr-2' : 'line-clamp-6'}`}
      >
        {description}
      </p>
      {expandable && (
        <button
          type="button"
          className={`${textLink} mt-2`}
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-controls={contentId}
        >
          {expanded ? 'Réduire' : 'Lire la suite'}
        </button>
      )}
    </div>
  )
}
