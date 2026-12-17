import type { ReactNode } from 'react'
import { eyebrow } from './classes'

export function Heading({ label, title, intro, action }: { label: string; title: string; intro: string; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-beige pb-7">
      <div className="min-w-0">
        <p className={eyebrow}>{label}</p>
        <h1 className="mt-2 break-words font-serif text-4xl leading-tight sm:text-6xl">{title}</h1>
        <p className="mt-3 max-w-xl break-words leading-relaxed text-muted">{intro}</p>
      </div>
      {action}
    </header>
  )
}
