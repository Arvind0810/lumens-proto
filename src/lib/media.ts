import { productArt, type FixtureKind } from '@/data/product-art'
import type { MediaItem } from '@/data/types'
import { useDemoStore } from '@/store/demo-store'

const UNSPLASH_WIDTH = /([?&])w=\d+/

/** Turns a stored media URL into something an <img> can load, sized for its slot. */
export function resolveMediaUrl(url: string, width = 1600): string {
  if (url.startsWith('art:')) {
    const [, kind, variant] = url.split(':')
    return productArt(kind as FixtureKind, Number(variant))
  }
  if (url.includes('images.unsplash.com')) return url.replace(UNSPLASH_WIDTH, `$1w=${width}`)
  return url
}

export function useMedia(id: string | null | undefined): MediaItem | undefined {
  return useDemoStore((s) => (id ? s.media.find((m) => m.id === id) : undefined))
}

export function useMediaUrl(id: string | null | undefined, width = 1600): string | undefined {
  const media = useMedia(id)
  return media ? resolveMediaUrl(media.url, width) : undefined
}

const MAX_UPLOAD_EDGE = 1280
const UPLOAD_QUALITY = 0.78

/**
 * Reads an uploaded image, downscales it so the demo store stays within the
 * browser's storage quota, and returns a data URL plus its dimensions.
 */
export async function readImageFile(file: File): Promise<{ url: string; width: number; height: number; size: number }> {
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => reject(new Error('Unsupported image'))
    el.src = source
  })
  const scale = Math.min(1, MAX_UPLOAD_EDGE / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.width * scale)
  canvas.height = Math.round(img.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  const url = canvas.toDataURL('image/jpeg', UPLOAD_QUALITY)
  return { url, width: img.width, height: img.height, size: file.size }
}
