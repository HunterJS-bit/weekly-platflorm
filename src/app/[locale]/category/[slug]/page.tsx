import type { Metadata } from 'next'
import { buildMagazineFeed } from '@/components/Magazine/fromCms'
import { PostImage } from '@/components/Magazine/PostImage'
import { JsonLd } from '@/components/JsonLd'
import { getTranslations } from 'next-intl/server'
import { notFound, permanentRedirect } from 'next/navigation'
import React from 'react'

import { Link } from '@/i18n/navigation'
import {
  getCachedCategory,
  getCachedCategoryPosts,
  getCachedTag,
} from '@/utilities/cachedQueries'
import {
  localizeCategoryDescription,
  localizeCategoryTitle,
} from '@/utilities/localizeCategory'
import { localizedPath, normalizeLocale } from '@/utilities/locale'
import { buildSeoMetadata, getMediaDimensions, getMediaURL } from '@/utilities/seo'
import { breadcrumbJsonLd, categoryJsonLd } from '@/utilities/structuredData'

type Args = {
  params: Promise<{
    locale?: string
    slug?: string
  }>
  searchParams: Promise<{
    page?: string
  }>
}

const POSTS_PER_PAGE = 12

export async function generateMetadata({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: Args): Promise<Metadata> {
  const { locale = 'sr', slug = '' } = await paramsPromise
  const { page: pageParam = '1' } = await searchParamsPromise
  const currentPage = Math.max(1, parseInt(pageParam, 10) || 1)
  const t = await getTranslations('category')
  const category = await getCachedCategory(slug)

  if (!category) {
    // Some legacy links point at `/category/<tag-slug>` (e.g. /category/vlada)
    // even though the slug is a tag. Send those to the real archive instead of
    // serving a 404 with a noindex meta tag.
    const tag = await getCachedTag(slug)

    if (tag) {
      return buildSeoMetadata({
        title: tag.title,
        description: tag.description,
        path: `/tag/${slug}`,
        locale,
      })
    }

    return buildSeoMetadata({
      title: t('notFound'),
      path: `/category/${slug}`,
      locale,
      noindex: true,
    })
  }

  const title = localizeCategoryTitle(category, locale)
  const description =
    localizeCategoryDescription(category, locale) || t('metadataDescription', { title })

  const imageDimensions = getMediaDimensions(category.meta?.image, 'og')

  return buildSeoMetadata({
    title,
    description,
    path:
      currentPage > 1 ? `/category/${slug}?page=${currentPage}` : `/category/${slug}`,
    image: getMediaURL(category.meta?.image, 'og'),
    imageAlt: category.meta?.image && typeof category.meta.image === 'object'
      ? category.meta.image.alt
      : title,
    imageWidth: imageDimensions?.width,
    imageHeight: imageDimensions?.height,
    locale,
  })
}

export default async function CategoryPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: Args) {
  const t = await getTranslations('category')
  const tPost = await getTranslations('post')
  const { locale = 'sr', slug = '' } = await paramsPromise
  const { page: pageParam = '1' } = await searchParamsPromise
  const currentPage = Math.max(1, parseInt(pageParam, 10) || 1)

  const categoryData = await getCachedCategory(slug)

  if (!categoryData) {
    const tag = await getCachedTag(slug)

    if (tag) {
      const target =
        currentPage > 1 ? `/tag/${slug}?page=${currentPage}` : `/tag/${slug}`

      permanentRedirect(localizedPath(normalizeLocale(locale), target))
    }

    notFound()
  }

  const categoryTitle = localizeCategoryTitle(categoryData, locale)
  const categoryDescription = localizeCategoryDescription(categoryData, locale)

  // Fetch posts for this category with pagination.
  const posts = await getCachedCategoryPosts(categoryData.id, currentPage)

  const feed = buildMagazineFeed(posts.docs, locale)
  const totalPages = Math.ceil((posts.totalDocs || 0) / POSTS_PER_PAGE)

  if (currentPage > Math.max(1, totalPages)) notFound()

  return (
    <div className="bg-[#f9f9f9] text-[#111] dark:bg-[#111] dark:text-white min-h-screen">
      <JsonLd
        data={[
          categoryJsonLd({ category: categoryData, path: `/category/${slug}`, locale }),
          breadcrumbJsonLd([
            { name: 'Početna', path: '/' },
            { name: categoryTitle, path: `/category/${slug}` },
          ]),
        ]}
      />
      {/* Category Header */}
      <div className="magazine-wrap py-16">
        <div className="max-w-4xl">
          <p className="text-xs tracking-[0.18em] uppercase text-[#999] mb-4">{t('label')}</p>
          <h1 className="text-[48px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#111] dark:text-white">
            {categoryTitle}
          </h1>
          {categoryDescription && (
            <p className="mt-4 text-lg text-[#8d8d8d] max-w-2xl">{categoryDescription}</p>
          )}
        </div>
      </div>

      {/* Posts Grid */}
      {feed.length > 0 ? (
        <div className="magazine-wrap pb-16">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-3">
            {feed.map((post) => (
              <article key={post.id} className="flex flex-col gap-4">
                <Link href={post.href} className="relative block h-[280px] overflow-hidden">
                  <PostImage
                    src={post.image}
                    alt={post.imageAlt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </Link>
                <div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {post.categories.map((cat) => (
                      <span
                        key={cat.slug || cat.title}
                        className="text-xs tracking-[0.14em] uppercase text-[#666]"
                      >
                        {cat.title}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-[24px] font-semibold leading-7 tracking-[-0.03em] text-[#111] dark:text-white">
                    <Link href={post.href}>{post.title}</Link>
                  </h3>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[#8d8d8d]">
                    <span>{post.author}</span>
                    <span>•</span>
                    <span>{post.date}</span>
                    <span>•</span>
                    <span>
                      {post.readTimeMinutes} {tPost('readTime')}
                    </span>
                  </div>
                  <p className="mt-4 text-[16px] leading-7 text-[#8d8d8d] line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {currentPage > 1 && (
                <Link
                  href={{
                    pathname: `/category/${slug}`,
                    query: { page: currentPage - 1 },
                  }}
                  className="rounded-full border border-[#ececec] bg-white px-4 py-2 text-sm text-[#111] transition-colors hover:bg-[#f0f0f0] dark:border-white/10 dark:bg-[#111] dark:text-white dark:hover:bg-[#222]"
                >
                  {t('pagination.previous')}
                </Link>
              )}

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <Link
                  key={pageNum}
                  href={{
                    pathname: `/category/${slug}`,
                    query: { page: pageNum },
                  }}
                  className={`rounded-full px-4 py-2 text-sm transition-colors ${
                    pageNum === currentPage
                      ? 'bg-[#111] text-white dark:bg-white dark:text-[#111]'
                      : 'border border-[#ececec] bg-white text-[#111] hover:bg-[#f0f0f0] dark:border-white/10 dark:bg-[#111] dark:text-white dark:hover:bg-[#222]'
                  }`}
                >
                  {pageNum}
                </Link>
              ))}

              {currentPage < totalPages && (
                <Link
                  href={{
                    pathname: `/category/${slug}`,
                    query: { page: currentPage + 1 },
                  }}
                  className="rounded-full border border-[#ececec] bg-white px-4 py-2 text-sm text-[#111] transition-colors hover:bg-[#f0f0f0] dark:border-white/10 dark:bg-[#111] dark:text-white dark:hover:bg-[#222]"
                >
                  {t('pagination.next')}
                </Link>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="magazine-wrap pb-16">
          <p className="text-lg text-[#8d8d8d]">{t('noPosts')}</p>
        </div>
      )}
    </div>
  )
}
