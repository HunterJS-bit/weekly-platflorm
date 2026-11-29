import { Clock } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import React from 'react'

import type { Post } from '@/payload-types'

import { Media } from '@/components/Media'
import { formatAuthors } from '@/utilities/formatAuthors'
import { localizeCategoryTitle } from '@/utilities/localizeCategory'
import { getReadingMinutes } from '@/utilities/readingTime'

export const PostHero: React.FC<{
  post: Post
  locale?: string
}> = async ({ post, locale = 'sr' }) => {
  const t = await getTranslations('post')
  const tCommon = await getTranslations('common')
  const { categories, content, heroImage, populatedAuthors, publishedAt, title } = post
  const readTimeMinutes = getReadingMinutes(content)

  const hasAuthors =
    populatedAuthors &&
    populatedAuthors.length > 0 &&
    formatAuthors(populatedAuthors, locale) !== ''

  return (
    <div className="relative -mt-[10.4rem] flex items-end">
      <div className="container relative z-10 pb-10 text-white lg:grid lg:grid-cols-[1fr_52rem_1fr]">
        <div className="col-start-1 col-span-1 md:col-start-2 md:col-span-2">
          <div className="mb-6 flex flex-wrap gap-2">
            {categories?.map((category, index) => {
              if (typeof category === 'object' && category !== null) {
                const titleToUse =
                  localizeCategoryTitle(category, locale) || tCommon('untitledCategory')

                return (
                  <span
                    key={index}
                    className="rounded-full border border-white/40 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.14em] uppercase backdrop-blur-sm"
                  >
                    {titleToUse}
                  </span>
                )
              }
              return null
            })}
          </div>

          <h1 className="font-serif text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.025em] text-balance drop-shadow-sm md:text-6xl lg:text-[4.25rem]">
            {title}
          </h1>

          <div className="mt-7 flex flex-wrap items-end gap-x-8 gap-y-4 border-t border-white/25 pt-5 text-sm">
            {hasAuthors && (
              <div className="flex flex-col gap-1">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">
                  {t('author')}
                </p>
                <p className="font-medium">{formatAuthors(populatedAuthors, locale)}</p>
              </div>
            )}
            {publishedAt && (
              <div className="flex flex-col gap-1">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-white/60 uppercase">
                  {t('datePublished')}
                </p>
                <time dateTime={publishedAt} className="font-medium">
                  {new Date(publishedAt).toLocaleDateString(
                    locale === 'sr' ? 'sr-Latn-RS' : 'en-US',
                    { month: 'long', day: 'numeric', year: 'numeric' },
                  )}
                </time>
              </div>
            )}
            <span className="inline-flex items-center gap-1.5 pb-0.5 text-white/80">
              <Clock className="size-4" aria-hidden="true" />
              {readTimeMinutes} {t('readTime')}
            </span>
          </div>
        </div>
      </div>
      <div className="min-h-[80vh] select-none">
        {heroImage && typeof heroImage !== 'string' && (
          <Media fill priority imgClassName="-z-10 object-cover" resource={heroImage} />
        )}
        <div className="absolute pointer-events-none left-0 bottom-0 w-full h-1/2 bg-linear-to-t from-black to-transparent" />
      </div>
    </div>
  )
}
