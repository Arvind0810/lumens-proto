import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { Button } from '@/components/ui/button'
import { Eyebrow } from './Section'

export function QuoteBand() {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <Reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-ink px-6 py-14 text-paper sm:px-12 sm:py-16">
        <Img mediaId="m-highway-night" width={1600} className="absolute inset-0 opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 glow-amber opacity-80" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <Eyebrow tone="dark">Free lighting audit</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Send us your floor plan. We’ll send back a lux plan and a payback figure.</h2>
            <p className="mt-3 text-paper/65">Our engineers model your site in DIALux and quote within 48 hours, at no cost.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-7">
              <Link to="/contact">
                Get a quote <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 border-white/20 bg-white/5 px-7 text-paper hover:bg-white/10 hover:text-paper">
              <Link to="/products">Browse the range</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
