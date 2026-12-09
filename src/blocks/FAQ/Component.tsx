import type { FAQBlock as FAQBlockProps } from '@/payload-types'

import { JsonLd } from '@/components/JsonLd'
import { cn } from '@/utilities/ui'
import React from 'react'

type Props = {
  className?: string
} & FAQBlockProps

export const FAQBlock: React.FC<Props> = ({ className, title, items }) => {
  const questions = (items ?? []).filter((item) => Boolean(item.question && item.answer))

  if (questions.length === 0) return null

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }

  return (
    <section
      className={cn(
        'not-prose my-8 rounded-2xl border border-border bg-card px-5 py-6 md:px-7',
        className,
      )}
    >
      <JsonLd data={jsonLd} />
      <h2 className="font-serif text-2xl font-semibold tracking-tight">
        {title || 'Česta pitanja'}
      </h2>
      <dl className="mt-4 divide-y divide-border">
        {questions.map((item, index) => (
          <div key={item.id ?? index} className="py-4 first:pt-0 last:pb-0">
            <dt className="text-[17px] font-semibold leading-7">{item.question}</dt>
            <dd className="mt-2 text-[15px] leading-7 text-muted-foreground">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
