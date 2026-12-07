import { Link } from 'react-router'
import { ArrowUpRight, Gauge, Sun, Thermometer } from 'lucide-react'
import { Img } from '@/components/Img'
import type { Product } from '@/data/types'
import { cn, fmtNumber } from '@/lib/utils'

export function ProductCard({ product, categoryName, className }: { product: Product; categoryName?: string; className?: string }) {
  const unit = product.sku.startsWith('ST-') ? '/m' : ''
  return (
    <Link
      to={`/products/${product.slug}`}
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border bg-card transition duration-300 outline-none hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-[0_18px_40px_-20px] hover:shadow-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50',
        className,
      )}
    >
      <div className="relative">
        <Img mediaId={product.images[0]?.mediaId} alt={product.images[0]?.alt} width={640} className="aspect-[4/3]" imgClassName="transition duration-500 group-hover:scale-[1.03]" />
        {categoryName && (
          <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">{categoryName}</span>
        )}
        <span className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 transition group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-mono text-[11.5px] tracking-wide text-muted-foreground">{product.sku}</p>
        <h3 className="mt-1 font-semibold tracking-tight text-ink">{product.name}</h3>
        <dl className="mt-4 grid grid-cols-3 gap-2 border-t pt-3 text-[12px]">
          <Spec icon={Gauge} label="Power" value={`${product.wattage} W${unit}`} />
          <Spec icon={Sun} label="Flux" value={`${fmtNumber(product.lumens)} lm`} />
          <Spec icon={Thermometer} label="CCT" value={product.cct.split(" / ")[0]} />
        </dl>
      </div>
    </Link>
  )
}

function Spec({ icon: Icon, label, value }: { icon: typeof Gauge; label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1 text-muted-foreground">
        <Icon className="size-3" aria-hidden />
        {label}
      </dt>
      <dd className="mt-0.5 truncate font-mono font-medium text-ink tabular-nums">{value}</dd>
    </div>
  )
}
