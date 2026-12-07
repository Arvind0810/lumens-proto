import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { resolveMediaUrl, useMedia } from '@/lib/media'

interface ImgProps {
  /** Media library id; takes precedence over src */
  mediaId?: string | null
  src?: string
  alt?: string
  /** Requested pixel width for remote images */
  width?: number
  className?: string
  imgClassName?: string
  eager?: boolean
}

/**
 * Image with a warm gradient fallback so layouts never collapse when a remote
 * photo fails (e.g. presenting offline).
 */
export function Img({ mediaId, src, alt, width = 1200, className, imgClassName, eager }: ImgProps) {
  const media = useMedia(mediaId)
  const url = media ? resolveMediaUrl(media.url, width) : src
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const failed = !url || failedUrl === url
  // Product packshots from the live site are shot on white: show the whole product on a light frame.
  const packshot = media?.url.startsWith('/live/products/') ?? false

  return (
    <div
      className={cn(
        'relative overflow-hidden',
        packshot ? 'bg-[#f4f4f2]' : 'bg-gradient-to-br from-[#2c2d31] via-[#1c1d20] to-[#121315]',
        className,
      )}
    >
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="absolute inset-0 glow-amber opacity-60" />
          <ImageOff className="relative size-6 text-primary/60" aria-hidden />
          <span className="sr-only">{alt ?? media?.alt}</span>
        </div>
      ) : (
        <img
          src={url}
          alt={alt ?? media?.alt ?? ''}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailedUrl(url ?? null)}
          className={cn('size-full object-cover', packshot && 'object-contain p-[7%] mix-blend-multiply', imgClassName)}
        />
      )}
    </div>
  )
}
