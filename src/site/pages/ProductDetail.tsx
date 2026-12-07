import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowRight, Check, ChevronRight, Download, FileText, Info, MessageSquareText, ShieldCheck, Truck, Wrench } from 'lucide-react'
import { toast } from 'sonner'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Product } from '@/data/types'
import { cn, fmtNumber } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { EnquiryForm } from '../components/EnquiryForm'
import { ProductCard } from '../components/ProductCard'
import { Container } from '../components/Section'
import { useCategoryMaps, useDocTitle } from '../components/hooks'
import NotFoundPage from './NotFound'

function Gallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0)
  const images = product.images
  const current = images[Math.min(active, images.length - 1)]

  if (!images.length) return <Img className="aspect-[4/3] rounded-2xl" alt={product.name} />

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl border bg-card">
        <Img key={current.mediaId} mediaId={current.mediaId} alt={current.alt} width={1400} className="aspect-[4/3] animate-in fade-in-0 duration-300" eager />
        {product.featured && <span className="absolute top-4 left-4 rounded-full bg-primary px-2.5 py-1 text-[11.5px] font-semibold text-ink shadow">Featured</span>}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5" role="tablist" aria-label="Product images">
          {images.map((img, i) => (
            <button
              key={img.mediaId + i}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Show image ${i + 1}: ${img.alt}`}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') setActive((a) => (a + 1) % images.length)
                if (e.key === 'ArrowLeft') setActive((a) => (a - 1 + images.length) % images.length)
              }}
              className={cn(
                'cursor-pointer overflow-hidden rounded-xl border-2 transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                i === active ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <Img mediaId={img.mediaId} alt="" width={240} className="aspect-square" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function SpecTable({ product }: { product: Product }) {
  return (
    <div className="space-y-6">
      {product.specGroups
        .filter((g) => g.rows.length)
        .map((g) => (
          <div key={g.id} className="overflow-hidden rounded-xl border bg-card">
            <h3 className="border-b bg-band px-5 py-3 text-[13px] font-semibold tracking-wide text-ink uppercase">{g.name}</h3>
            <table className="w-full text-[14px]">
              <tbody>
                {g.rows.map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <th scope="row" className="w-1/2 px-5 py-3 text-left font-normal text-muted-foreground">
                      {r.label}
                    </th>
                    <td className="px-5 py-3 font-medium text-ink">
                      <span className="font-mono tabular-nums">{r.value}</span>
                      {r.unit && <span className="ml-1 text-muted-foreground">{r.unit}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      <p className="flex items-start gap-2 text-[13px] text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        Indicative values for this product type. Please confirm against the latest Lumens datasheet or ask our team.
      </p>
    </div>
  )
}

export default function ProductDetailPage() {
  const { slug } = useParams()
  const products = useDemoStore((s) => s.products)
  const media = useDemoStore((s) => s.media)
  const { byId, topOf } = useCategoryMaps()
  const product = products.find((p) => p.slug === slug && p.status === 'published')
  useDocTitle(product ? `${product.name} (${product.sku})` : 'Product not found')

  const related = useMemo(() => {
    if (!product) return []
    const explicit = product.relatedIds.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p && p.status === 'published')
    if (explicit.length) return explicit.slice(0, 3)
    const top = topOf(product.categoryId)?.id
    return products.filter((p) => p.id !== product.id && p.status === 'published' && topOf(p.categoryId)?.id === top).slice(0, 3)
  }, [product, products, topOf])

  if (!product) return <NotFoundPage what="product" />

  const category = byId.get(product.categoryId)
  const parent = category?.parentId ? byId.get(category.parentId) : undefined
  const efficacy = Math.round(product.lumens / product.wattage)
  const warranty = product.specGroups.flatMap((g) => g.rows).find((r) => r.label.toLowerCase().includes('warranty'))
  const ip = product.specGroups.flatMap((g) => g.rows).find((r) => r.label.toLowerCase().includes('ingress'))
  const unitSuffix = product.sku.startsWith('ST-') ? '/m' : ''

  const keyFigures = [
    { label: 'Power', value: `${product.wattage}`, unit: `W${unitSuffix}` },
    { label: 'Luminous flux', value: fmtNumber(product.lumens), unit: `lm${unitSuffix}` },
    { label: 'Efficacy', value: `${efficacy}`, unit: 'lm/W' },
    { label: 'CCT', value: product.cct, unit: '' },
  ]

  const scrollToForm = () => document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <>
      <div className="border-b bg-card pt-16 lg:pt-[72px]">
        <Container>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 py-4 text-[13px] text-muted-foreground">
            <Link to="/products" className="hover:text-ink">
              Products
            </Link>
            {parent && (
              <>
                <ChevronRight className="size-3.5" />
                <Link to={`/products?category=${parent.slug}`} className="hover:text-ink">
                  {parent.name}
                </Link>
              </>
            )}
            {category && (
              <>
                <ChevronRight className="size-3.5" />
                <Link to={`/products?category=${category.slug}`} className="hover:text-ink">
                  {category.name}
                </Link>
              </>
            )}
            <ChevronRight className="size-3.5" />
            <span aria-current="page" className="font-medium text-ink">
              {product.name}
            </span>
          </nav>
        </Container>
      </div>

      <Container className="py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
          <div className="min-w-0 space-y-14">
            <div className="grid gap-8 xl:grid-cols-2">
              <Gallery product={product} />
              <div>
                <p className="font-mono text-[13px] tracking-wide text-muted-foreground">{product.sku}</p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{product.name}</h1>
                <p className="mt-4 text-[16px] leading-relaxed text-ink/75">{product.shortDescription}</p>
                <dl className="mt-6 grid grid-cols-2 gap-3">
                  {keyFigures.map((f) => (
                    <div key={f.label} className="rounded-xl border bg-card px-4 py-3">
                      <dt className="text-[12px] text-muted-foreground">{f.label}</dt>
                      <dd className="mt-0.5 font-mono text-xl font-semibold text-ink tabular-nums">
                        {f.value}
                        {f.unit && <span className="ml-1 text-[13px] font-normal text-muted-foreground">{f.unit}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
                <ul className="mt-6 space-y-2 text-[14px] text-ink/80">
                  {warranty && (
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="size-4 text-amber-strong" /> {warranty.value} {warranty.unit} warranty
                    </li>
                  )}
                  {ip && (
                    <li className="flex items-center gap-2">
                      <Check className="size-4 text-amber-strong" /> {ip.value} rated, BIS-registered
                    </li>
                  )}
                  <li className="flex items-center gap-2">
                    <Truck className="size-4 text-amber-strong" /> Pan-India service team
                  </li>
                </ul>
                {product.applications.length > 0 && (
                  <div className="mt-6">
                    <p className="text-[12px] font-medium tracking-wide text-muted-foreground uppercase">Applications</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.applications.map((a) => (
                        <Link key={a} to={`/products?q=${encodeURIComponent(a)}`}>
                          <Badge variant="default" className="px-3 py-1 text-[12.5px] hover:bg-primary/25">
                            {a}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
                <Button size="lg" className="mt-7 w-full lg:hidden" onClick={scrollToForm}>
                  <MessageSquareText /> Enquire about this product
                </Button>
              </div>
            </div>

            <section aria-labelledby="overview">
              <h2 id="overview" className="text-2xl font-semibold tracking-tight text-ink">
                Overview
              </h2>
              {/* Description HTML comes from seed data or the admin's rich-text editor (trusted, same-origin prototype content). */}
              <div className="prose-lumen mt-4 max-w-3xl text-[15.5px] text-ink/80" dangerouslySetInnerHTML={{ __html: product.description }} />
            </section>

            <section aria-labelledby="specs">
              <h2 id="specs" className="mb-5 text-2xl font-semibold tracking-tight text-ink">
                Technical specifications
              </h2>
              <SpecTable product={product} />
            </section>

            {product.documents.length > 0 && (
              <section aria-labelledby="downloads">
                <h2 id="downloads" className="mb-5 text-2xl font-semibold tracking-tight text-ink">
                  Downloads
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {product.documents.map((d) => {
                    const file = media.find((m) => m.id === d.mediaId)
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toast.success(`${d.title}`, { description: 'Download starts in the live site. Files here are placeholders.' })}
                        className="group flex cursor-pointer items-center gap-4 rounded-xl border bg-card p-4 text-left transition outline-none hover:border-primary/50 hover:shadow-sm focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      >
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                          <FileText className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12px] font-medium text-amber-strong">{d.type}</span>
                          <span className="block truncate font-medium text-ink">{d.title}</span>
                          {file && <span className="block truncate font-mono text-[11.5px] text-muted-foreground">{file.name}</span>}
                        </span>
                        <Download className="size-4 text-muted-foreground transition group-hover:text-ink" />
                      </button>
                    )
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Enquiry form: sticky on desktop, below content on mobile */}
          <aside id="enquire" className="scroll-mt-24">
            <div className="lg:sticky lg:top-24">
              <div className="relative overflow-hidden rounded-2xl border bg-card p-6 shadow-[0_24px_60px_-30px] shadow-primary/40">
                <div className="pointer-events-none absolute -top-24 -right-24 size-56 glow-amber opacity-60" />
                <div className="relative">
                  <h2 className="text-xl font-semibold tracking-tight text-ink">Enquire about this product</h2>
                  <div className="mt-3 mb-5 flex items-center gap-3 rounded-xl border bg-background p-2.5">
                    <Img mediaId={product.images[0]?.mediaId} width={160} className="size-12 shrink-0 rounded-lg" />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-ink">{product.name}</p>
                      <p className="font-mono text-[11.5px] text-muted-foreground">{product.sku}</p>
                    </div>
                  </div>
                  <EnquiryForm
                    key={product.id}
                    idPrefix="pdp"
                    dense
                    productId={product.id}
                    source="Product page"
                    submitLabel="Request a quote"
                    defaultMessage={`Hi, I'm interested in the ${product.name} (${product.sku}). Please share pricing and lead time for `}
                  />
                </div>
              </div>
              <p className="mt-4 flex items-center justify-center gap-2 text-[12.5px] text-muted-foreground">
                <Wrench className="size-3.5" /> Need help choosing? Our team can recommend the right luminaire for your site.
              </p>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-20">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 id="related" className="text-2xl font-semibold tracking-tight text-ink">
                Related products
              </h2>
              {parent && (
                <Link to={`/products?category=${parent.slug}`} className="inline-flex items-center gap-1 text-[14px] font-medium text-amber-strong hover:underline">
                  All {parent.name.toLowerCase()} <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 60}>
                  <ProductCard product={p} categoryName={byId.get(p.categoryId)?.name} className="h-full" />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </Container>

      {/* Mobile sticky enquiry trigger */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/90 p-3 backdrop-blur-md lg:hidden">
        <Button size="lg" className="w-full" onClick={scrollToForm}>
          <MessageSquareText /> Enquire about {product.name}
        </Button>
      </div>
      <div className="h-16 lg:hidden" aria-hidden />
    </>
  )
}
