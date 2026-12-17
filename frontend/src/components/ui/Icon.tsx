import type { ReactNode } from 'react'

const icons = {
  arrow: <><path d="M4 12h15m-6-6 6 6-6 6" /></>,
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  heart: <path d="M20.8 8.6c0 4.6-8.8 9.8-8.8 9.8s-8.8-5.2-8.8-9.8a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z" />,
  hanger: <path d="M9.8 6.2a2.2 2.2 0 1 1 3.1 2c-.6.3-.9 1-.9 1.8v.5m0 0L3.3 16a1.1 1.1 0 0 0 .6 2h16.2a1.1 1.1 0 0 0 .6-2L12 10.5Z" />,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" />,
  user: <><circle cx="12" cy="7.5" r="3.4" /><path d="M5 20v-1a7 7 0 0 1 14 0v1" /></>,
  search: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4.5 4.5" /></>,
  edit: <><path d="m14.8 5.2 4 4M4 20l1-5L16 4a1.5 1.5 0 0 1 2 0l2 2a1.5 1.5 0 0 1 0 2L9 19l-5 1Z" /></>,
  trash: <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />,
  spark: <path d="M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z" />,
  check: <path d="m5 12 4 4L19 6" />,
  rotate: <path d="M3 12a9 9 0 1 1 3 7M3 5v7h7" />,
} as const

export type IconName = keyof typeof icons

export function Icon({ name, className = '', filled = false }: { name: IconName; className?: string; filled?: boolean }) {
  return (
    <svg aria-hidden="true" className={`size-5 shrink-0 ${className}`} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" fill={filled ? 'currentColor' : 'none'} strokeLinecap="round" strokeLinejoin="round">
      {icons[name] as ReactNode}
    </svg>
  )
}
