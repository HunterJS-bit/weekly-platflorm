import type { TimelineBlock as TimelineBlockProps } from '@/payload-types'

import { cn } from '@/utilities/ui'
import React from 'react'

type Props = {
  className?: string
} & TimelineBlockProps

export const TimelineBlock: React.FC<Props> = ({ className, title, description, entries }) => {
  const rows = (entries ?? []).filter((entry) => Boolean(entry.year && entry.milestone))

  if (rows.length === 0) return null

  return (
    <section className={cn('not-prose my-8', className)}>
      {title && (
        <h2 className="font-serif text-2xl font-semibold tracking-tight">{title}</h2>
      )}
      {description && (
        <p className="mt-2 text-[15px] leading-7 text-muted-foreground">{description}</p>
      )}

      <div className="mt-4 overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-left text-[15px] leading-6">
          <thead className="bg-card">
            <tr>
              <th scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">
                Godina
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Prekretnica
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Ekonomski / naftni efekat
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entry, index) => (
              <tr key={entry.id ?? index} className="border-t border-border align-top">
                <th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">
                  {entry.year}
                </th>
                <td className="px-4 py-3">{entry.milestone}</td>
                <td className="px-4 py-3 text-muted-foreground">{entry.impact}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
