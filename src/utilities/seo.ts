import type { Metadata } from 'next'

import type { Media } from '@/payload-types'

import { getServerSideURL } from './getURL'
import {
  localeAlternates,
  localeOg,
  localizedPath,
  normalizeLocale,
} from './locale'

export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Infotaktik'
export const DEFAULT_DESCRIPTION = 'Vaš nedeljni nezavisni internet magazin. Donosimo vam analize, priče i perspektive iz prvih redova, bez kompromisa. Informišite se drugačije.'

export const DEFAULT_OG_IMAGE = '/og-default.jpg'

export const absoluteUrl = (path = '/'): string => {
  const base = getServerSideURL().replace(/\/$/, '')

  if (!path) return base
  if (/^https?:\/\//i.test(path)) return path

  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

export const getMediaURL = (
  image?: Media | number | null,
  preferredSize: 'og' | 'xlarge' | 'large' | 'medium' = 'og',
): string | null => {
  if (!image || typeof image !== 'object') return null

  const sizedUrl = image.sizes?.[preferredSize]?.url
  const url = sizedUrl || image.url

  return url ? absoluteUrl(url) : null
}

/**
 * Returns the intrinsic dimensions of the image variant that `getMediaURL`
 * resolves to, so Open Graph tags describe the real asset instead of always
 * assuming the default 1200x630.
 */
export const getMediaDimensions = (
  image?: Media | number | null,
  preferredSize: 'og' | 'xlarge' | 'large' | 'medium' = 'og',
): { width: number; height: number } | null => {
  if (!image || typeof image !== 'object') return null

  const sized = image.sizes?.[preferredSize]
  const width = sized?.width ?? image.width
  const height = sized?.height ?? image.height

  return width && height ? { width, height } : null
}

export const buildSeoTitle = (title?: string | null): string => {
  if (!title) return SITE_NAME
  if (title.includes(SITE_NAME)) return title

  return `${title} | ${SITE_NAME}`
}

type SeoMetadataArgs = {
  title?: string | null
  description?: string | null
  path?: string
  image?: string | null
  imageAlt?: string | null
  imageWidth?: number | null
  imageHeight?: number | null
  type?: 'website' | 'article'
  publishedTime?: string | null
  modifiedTime?: string | null
  authors?: string[]
  section?: string | null
  tags?: string[]
  locale?: string
  noindex?: boolean
}

export const buildSeoMetadata = ({
  title,
  description,
  path = '/',
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  type = 'website',
  publishedTime,
  modifiedTime,
  authors,
  section,
  tags,
  locale,
  noindex = false,
}: SeoMetadataArgs): Metadata => {
  const resolvedLocale = normalizeLocale(locale)
  const canonical = absoluteUrl(localizedPath(resolvedLocale, path))
  const resolvedTitle = buildSeoTitle(title)
  const resolvedDescription = description || DEFAULT_DESCRIPTION
  const resolvedImage = image || absoluteUrl(DEFAULT_OG_IMAGE)

  const openGraph = {
    type,
    url: canonical,
    title: resolvedTitle,
    description: resolvedDescription,
    siteName: SITE_NAME,
    locale: localeOg(resolvedLocale),
    images: [
      {
        url: resolvedImage,
        width: imageWidth || 1200,
        height: imageHeight || 630,
        alt: imageAlt || resolvedTitle,
      },
    ],
    ...(type === 'article'
      ? {
          publishedTime: publishedTime || undefined,
          modifiedTime: modifiedTime || undefined,
          authors: authors?.length ? authors : undefined,
          section: section || undefined,
          tags: tags?.length ? tags : undefined,
        }
      : {}),
  } as Metadata['openGraph']

  return {
    title: resolvedTitle,
    description: resolvedDescription,
    alternates: {
      canonical,
      languages: localeAlternates(resolvedLocale, canonical),
    },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title: resolvedTitle,
      description: resolvedDescription,
      images: [resolvedImage],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
