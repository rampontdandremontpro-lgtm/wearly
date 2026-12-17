import type { ReactNode } from 'react'

export function Label({ title, children }: { title: string; children: ReactNode }) {
  return (
    <label className="grid min-w-0 gap-2 font-medium">
      {title}
      {children}
    </label>
  )
}
