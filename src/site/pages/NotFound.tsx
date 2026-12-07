import { Link } from 'react-router'
import { ArrowLeft, LampCeiling } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Container } from '../components/Section'
import { useDocTitle } from '../components/hooks'

export default function NotFoundPage({ what = 'page' }: { what?: string }) {
  useDocTitle('Not found')
  return (
    <Container className="flex min-h-[70vh] flex-col items-center justify-center pt-28 pb-20 text-center">
      <div className="relative">
        <div className="absolute inset-0 -m-10 glow-amber opacity-70" />
        <LampCeiling className="relative size-14 text-amber-strong" strokeWidth={1.5} />
      </div>
      <p className="mt-8 font-mono text-sm text-muted-foreground">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">We couldn’t find that {what}</h1>
      <p className="mt-3 max-w-md text-muted-foreground">It may have been renamed or retired from the range. Try the catalogue, or ask our team for an equivalent.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild>
          <Link to="/products">
            <ArrowLeft /> Browse products
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/contact">Contact us</Link>
        </Button>
      </div>
    </Container>
  )
}
