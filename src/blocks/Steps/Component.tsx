import type { StepsBlock as StepsBlockProps } from '@/payload-types'

import { cn } from '@/utilities/ui'
import React from 'react'

type Props = {
  className?: string
} & StepsBlockProps

export const StepsBlock: React.FC<Props> = ({ className, title, steps }) => {
  const items = (steps ?? []).filter((step) => Boolean(step.title))

  if (items.length === 0) return null

  return (
    <section
      className={cn(
        'not-prose my-8 rounded-2xl border border-border bg-card px-5 py-6 md:px-7',
        className,
      )}
    >
      {title && (
        <h2 className="font-serif text-2xl font-semibold tracking-tight">{title}</h2>
      )}
      <ol className="mt-5 space-y-5">
        {items.map((step, index) => (
          <li key={step.id ?? index} className="flex gap-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="text-[17px] font-semibold leading-7">{step.title}</p>
              {step.description && (
                <p className="mt-1 text-[15px] leading-7 text-muted-foreground">
                  {step.description}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
