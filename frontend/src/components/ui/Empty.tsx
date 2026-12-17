import type { ReactNode } from 'react'
import { Icon } from './Icon'

export function Empty({ title, caption, action }: { title: string; caption: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 border border-dashed border-taupe bg-paper p-6 text-center">
      <Icon name="hanger" className="text-wine" />
      <p className="font-serif text-2xl">{title}</p>
      <p className="max-w-sm text-muted">{caption}</p>
      {action}
    </div>
  )
}
