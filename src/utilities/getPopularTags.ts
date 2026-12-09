import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { Tag } from '@/payload-types'

const POPULAR_TAGS_LIMIT = 6

/**
 * Returns the tags attached to the most published posts. Ties are ordered
 * alphabetically so the list is stable between cache refreshes.
 */
const fetchPopularTags = async (): Promise<Tag[]> => {
  const payload = await getPayload({ config: configPromise })

  const [tagsResult, postsResult] = await Promise.all([
    payload.find({
      collection: 'tags',
      depth: 0,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'posts',
      depth: 0,
      overrideAccess: false,
      pagination: false,
      select: { tags: true },
      where: { _status: { equals: 'published' } },
    }),
  ])

  const counts = new Map<number, number>()

  for (const post of postsResult.docs) {
    if (!Array.isArray(post.tags)) continue

    const seen = new Set<number>()

    for (const tag of post.tags) {
      const id =
        typeof tag === 'number' ? tag : tag && typeof tag === 'object' ? tag.id : null

      // Guard against duplicate relations and unresolved references.
      if (typeof id !== 'number' || seen.has(id)) continue

      seen.add(id)
      counts.set(id, (counts.get(id) ?? 0) + 1)
    }
  }

  return tagsResult.docs
    .map((tag) => ({ count: counts.get(tag.id) ?? 0, tag }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count || a.tag.title.localeCompare(b.tag.title, 'sr'))
    .slice(0, POPULAR_TAGS_LIMIT)
    .map((entry) => entry.tag)
}

export const getCachedPopularTags = unstable_cache(fetchPopularTags, ['popular-tags'], {
  tags: ['tags', 'posts'],
  revalidate: 3600,
})
