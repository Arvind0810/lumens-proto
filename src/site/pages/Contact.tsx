import { useSearchParams } from 'react-router'
import { Clock, Mail, MapPin, Navigation, Phone } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { SampleBadge } from '@/components/SampleBadge'
import { SocialIcon } from '@/components/SocialIcons'
import { Button } from '@/components/ui/button'
import { useDemoStore } from '@/store/demo-store'
import { EnquiryForm } from '../components/EnquiryForm'
import { Container, PageHero } from '../components/Section'
import { useDocTitle } from '../components/hooks'

export default function ContactPage() {
  useDocTitle('Contact')
  const [params] = useSearchParams()
  const settings = useDemoStore((s) => s.settings)
  const products = useDemoStore((s) => s.products)
  const product = products.find((p) => p.slug === params.get('product'))
  const telHref = `tel:${settings.phone.replace(/[^\d+]/g, '')}`
  const waHref = `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell us about your site. We’ll do the maths."
        description="Share your requirement and a lighting engineer will reply within one working day with options, a lux plan and pricing."
        mediaId="m-office-team"
      >
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-12">
            <a href={telHref}>
              <Phone /> Call {settings.phone}
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-12 border-white/20 bg-white/5 text-paper hover:bg-white/10 hover:text-paper">
            <a href={waHref} target="_blank" rel="noreferrer">
              <SocialIcon name="whatsapp" className="size-4 text-[#25D366]" /> WhatsApp us
            </a>
          </Button>
        </div>
        <p className="mt-3 flex items-center gap-2 text-[12.5px] text-paper/50">
          Phone and WhatsApp numbers are placeholders <SampleBadge />
        </p>
      </PageHero>

      <Container className="py-14 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          <Reveal className="rounded-2xl border bg-card p-6 shadow-[0_24px_60px_-34px] shadow-primary/40 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">Send an enquiry</h2>
            <p className="mt-1 mb-6 text-[14px] text-muted-foreground">Fields marked * are required.</p>
            <EnquiryForm
              key={product?.id ?? 'general'}
              idPrefix="contact"
              source="Contact page"
              productId={null}
              defaultMessage={product ? `I'd like a quote for the ${product.name} (${product.sku}). ` : ''}
            />
          </Reveal>

          <div className="space-y-5">
            <Reveal delay={80} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <ContactLine icon={Mail} label="Sales" value={settings.salesEmail} href={`mailto:${settings.salesEmail}`} />
              <ContactLine icon={Mail} label="Service & support" value={settings.supportEmail} href={`mailto:${settings.supportEmail}`} />
              <ContactLine icon={Clock} label="Office hours" value="Mon–Sat, 9:30 am – 6:30 pm IST" />
            </Reveal>

            <Reveal delay={140}>
              <div className="relative h-56 overflow-hidden rounded-2xl border bg-ink" role="img" aria-label="Map placeholder showing office locations">
                <div className="absolute inset-0 bg-grid opacity-60" />
                <svg className="absolute inset-0 size-full text-white/10" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden>
                  <path d="M0 160 C80 140 120 180 200 150 S320 90 400 120" stroke="currentColor" strokeWidth="10" fill="none" />
                  <path d="M120 0 C140 80 110 140 150 220" stroke="currentColor" strokeWidth="6" fill="none" />
                  <path d="M260 0 C250 60 300 120 280 220" stroke="currentColor" strokeWidth="4" fill="none" />
                </svg>
                {[
                  ['24%', '62%'],
                  ['52%', '38%'],
                  ['76%', '24%'],
                ].map(([left, top], i) => (
                  <span key={i} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left, top }}>
                    <span className="absolute inset-0 -m-3 animate-ping rounded-full bg-primary/30" />
                    <MapPin className="relative size-6 fill-primary text-ink" />
                  </span>
                ))}
                <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-lg bg-black/60 px-3 py-2 text-[12px] text-paper/80 backdrop-blur">
                  <span>Interactive map loads on the live site</span>
                  <Navigation className="size-3.5 text-primary" />
                </div>
              </div>
            </Reveal>

            <div className="space-y-3">
              {settings.addresses.map((a, i) => (
                <Reveal key={a.id} delay={180 + i * 60} className="rounded-2xl border bg-card p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-ink">{a.label}</h3>
                    <SampleBadge />
                  </div>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
                    {a.lines}
                    <br />
                    {a.city}
                  </p>
                  <a href={`tel:${a.phone.replace(/[^\d+]/g, '')}`} className="mt-3 inline-flex items-center gap-2 text-[14px] font-medium text-amber-strong hover:underline">
                    <Phone className="size-3.5" /> {a.phone}
                  </a>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </>
  )
}

function ContactLine({ icon: Icon, label, value, href }: { icon: typeof Mail; label: string; value: string; href?: string }) {
  const body = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-amber-strong">
        <Icon className="size-4.5" />
      </span>
      <span className="min-w-0">
        <span className="block text-[12px] text-muted-foreground">{label}</span>
        <span className="block truncate font-medium text-ink">{value}</span>
      </span>
    </>
  )
  const cls = 'flex items-center gap-3 rounded-2xl border bg-card p-4 transition'
  return href ? (
    <a href={href} className={`${cls} hover:border-primary/50`}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  )
}
