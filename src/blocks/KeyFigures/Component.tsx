import type { KeyFiguresBlock as KeyFiguresBlockProps } from '@/payload-types'

import { cn } from '@/utilities/ui'
import React from 'react'

type Props = {
  className?: string
} & KeyFiguresBlockProps

export const KeyFiguresBlock: React.FC<Props> = ({ className, title, items }) => {
  const figures = (items ?? []).filter((item) => Boolean(item.label && item.value))

  if (figures.length === 0) return null

  return (
    <section
      className={cn(
        'not-prose my-8 rounded-2xl border border-border bg-card px-5 py-6 md:px-7',
        className,
      )}
    >
      <h2 className="font-serif text-2xl font-semibold tracking-tight">
        {title || 'Ključne brojke'}
      </h2>
      <ul className="mt-4 space-y-3">
        {figures.map((item, index) => (
          <li key={item.id ?? index} className="flex gap-3 text-[16px] leading-7">
            <span
              className="mt-2.5 size-1.5 shrink-0 rounded-full bg-foreground"
              aria-hidden="true"
            />
            <span>
              <span className="font-semibold">{item.label}: </span>
              <span className="text-muted-foreground">{item.value}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
