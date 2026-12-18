import type { Post } from '@/payload-types'

import { RelatedPosts } from '@/blocks/RelatedPosts/Component'
import PageClient from '@/app/[locale]/posts/[slug]/page.client'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import CommentsSection from '@/components/CommentsSection'
import { JsonLd } from '@/components/JsonLd'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { PostHero } from '@/heros/PostHero'
import { getCachedRelatedPosts } from '@/utilities/cachedQueries'
import { localizeCategoryTitle } from '@/utilities/localizeCategory'
import { articleJsonLd, breadcrumbJsonLd } from '@/utilities/structuredData'
import { getTranslations } from 'next-intl/server'
import React from 'react'
import RichText from '@/components/RichText'
import { Link } from '@/i18n/navigation'

const relationIDs = (values: unknown): number[] => {
  if (!Array.isArray(values)) return []

  return values
    .map((value) => {
      if (typeof value === 'number') return value
      if (value && typeof value === 'object' && 'id' in value && typeof value.id === 'number') {
        return value.id
      }
      return null
    })
    .filter((id): id is number => id !== null)
}

export const PostArticle = async ({
  post,
  locale,
  draft = false,
}: {
  post: Post
  locale: string
  draft?: boolean
}) => {
  const t = await getTranslations('post')
  const tCommon = await getTranslations('common')
  const tNav = await getTranslations('nav')
  const postPath = `/posts/${post.slug}`
  const url = postPath
  const primaryCategory = (post.categories ?? []).find(
    (category): category is Exclude<typeof category, number> => typeof category === 'object',
  )

  const breadcrumbs = [
    { name: tCommon('home'), path: '/' },
    { name: tNav('posts'), path: '/posts' },
    ...(primaryCategory
      ? [
          {
            name: localizeCategoryTitle(primaryCategory, locale),
            path: `/category/${primaryCategory.slug}`,
          },
        ]
      : []),
    { name: post.title, path: postPath },
  ]

  const linkedPosts = (post.relatedPosts ?? []).filter(
    (related): related is Post =>
      typeof related === 'object' && related !== null && related.id !== post.id,
  )

  // If the editor did not link any posts manually, fall back to posts from the
  // same categories/tags (or the latest published posts) so the section is useful.
  const relatedPosts = (linkedPosts.length
    ? linkedPosts
    : await getCachedRelatedPosts({
        categoryIDs: relationIDs(post.categories),
        limit: 2,
        postID: post.id,
        tagIDs: relationIDs(post.tags),
      })
  ).slice(0, 2)

  const authors = (post.populatedAuthors ?? []).filter((author) => Boolean(author.name))
  const summaryText = post.summary?.text?.trim()
  const summaryPoints = (post.summary?.points ?? []).filter((item) =>
    Boolean(item.point?.trim()),
  )
  const hasSummary = Boolean(summaryText) || summaryPoints.length > 0

  return (
    <article className="pt-16 pb-16">
      <JsonLd
        data={[
          articleJsonLd({ post, path: postPath, locale }),
          breadcrumbJsonLd(breadcrumbs),
        ]}
      />
      <PageClient />

      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <PostHero post={post} locale={locale} />

      <div className="flex flex-col items-center gap-4 pt-8">
        <div className="container">
          {hasSummary && (
            <section className="mx-auto mb-10 max-w-[52rem] border border-border bg-white px-5 py-7 dark:bg-[#151515] md:px-10">
              <h2 className="font-serif text-[22px] font-semibold tracking-tight">
                {t('shortVersion')}
              </h2>
              {summaryText && (
                <p className="mt-3 text-[16px] leading-7 text-[#3d3d3d] dark:text-white/70">
                  {summaryText}
                </p>
              )}
              {summaryPoints.length > 0 && (
                <ul className="mt-4 space-y-3 border-l-2 border-[#111] pl-5 dark:border-white">
                  {summaryPoints.map((item, index) => (
                    <li
                      key={item.id ?? index}
                      className="text-[16px] leading-7 text-[#3d3d3d] dark:text-white/70"
                    >
                      {item.point}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <div className="mx-auto max-w-[52rem] rounded-2xl border border-border bg-white px-5 py-9 shadow-sm dark:bg-[#151515] md:px-12 md:py-14">
            <RichText
              className="article-prose"
              data={post.content}
              enableGutter={false}
              proseSize="lg"
            />
          </div>

          {authors.length > 0 && (
            <section className="mx-auto mt-10 max-w-[52rem] rounded-2xl border border-border bg-white px-5 py-8 dark:bg-[#151515] md:px-12">
              <h2 className="font-serif text-2xl font-semibold tracking-tight">
                {t('aboutAuthor')}
              </h2>
              <div className="mt-5 flex flex-col gap-6">
                {authors.map((author) => (
                  <div
                    key={author.id}
                    className="border-t border-border pt-5 first:border-t-0 first:pt-0"
                  >
                    <p className="text-[17px] font-semibold">
                      {author.slug ? (
                        <Link
                          href={`/author/${author.slug}`}
                          className="transition-opacity hover:opacity-70"
                        >
                          {author.name}
                        </Link>
                      ) : (
                        author.name
                      )}
                    </p>
                    {author.bio && (
                      <p className="mt-2 text-[15px] leading-7 text-[#737373] dark:text-white/60">
                        {author.bio}
                      </p>
                    )}
                    {author.slug && (
                      <Link
                        href={`/author/${author.slug}`}
                        className="mt-3 inline-block text-sm font-medium hover:underline"
                      >
                        {t('viewAllArticles')}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          <CommentsSection postId={String(post.id)} />

          {relatedPosts.length > 0 && (
            <section className="mt-14 border-t border-border pt-10">
              <h2 className="mb-6 font-serif text-3xl font-semibold tracking-tight">
                {t('relatedPosts')}
              </h2>
              <RelatedPosts docs={relatedPosts} enableGutter={false} />
            </section>
          )}
        </div>
      </div>
    </article>
  )
}
