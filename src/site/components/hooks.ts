import { useEffect, useMemo } from 'react'
import { useDemoStore } from '@/store/demo-store'

export function useDocTitle(title: string) {
  const siteName = useDemoStore((s) => s.settings.siteName)
  useEffect(() => {
    document.title = title ? `${title} | ${siteName}` : `${siteName} | Lighting that works`
  }, [title, siteName])
}

/** Published products sorted by sort order. Selects raw slice, derives with memo (stable refs). */
export function usePublishedProducts() {
  const products = useDemoStore((s) => s.products)
  return useMemo(() => products.filter((p) => p.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder), [products])
}

export function usePublishedBlogs() {
  const blogs = useDemoStore((s) => s.blogs)
  return useMemo(
    () =>
      blogs
        .filter((b) => b.status === 'published' && b.publishedAt)
        .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')),
    [blogs],
  )
}

export function useCategoryMaps() {
  const categories = useDemoStore((s) => s.categories)
  return useMemo(() => {
    const byId = new Map(categories.map((c) => [c.id, c]))
    const parents = categories.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder)
    const childrenOf = (id: string) => categories.filter((c) => c.parentId === id).sort((a, b) => a.sortOrder - b.sortOrder)
    const topOf = (id: string) => {
      const c = byId.get(id)
      return c?.parentId ? byId.get(c.parentId) : c
    }
    return { byId, parents, childrenOf, topOf, categories }
  }, [categories])
}
