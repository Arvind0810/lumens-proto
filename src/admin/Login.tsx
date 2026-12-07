import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { ArrowLeft, Info, Loader2 } from 'lucide-react'
import { Img } from '@/components/Img'
import { Logo } from '@/components/Logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDemoStore } from '@/store/demo-store'
import { Field } from './components/Field'

const SIGN_IN_DELAY_MS = 600

export default function AdminLogin() {
  const signedIn = useDemoStore((s) => !!s.sessionUserId)
  const signIn = useDemoStore((s) => s.signIn)
  const navigate = useNavigate()
  const [email, setEmail] = useState('vikram.desai@lumensled.example')
  const [password, setPassword] = useState('demo-password')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    document.title = 'Sign in | Lumens LED Admin'
  }, [])

  if (signedIn && !busy) return <Navigate to="/admin" replace />

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (!email.trim()) next.email = 'Enter your work email'
    if (!password) next.password = 'Enter your password'
    setErrors(next)
    if (Object.keys(next).length) return
    setBusy(true)
    window.setTimeout(() => {
      signIn(email)
      navigate('/admin')
    }, SIGN_IN_DELAY_MS)
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Website
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in to the admin console</h1>
          <p className="mt-2 text-sm text-muted-foreground">Manage products, content and enquiries for the Lumens LED website.</p>
          <form onSubmit={submit} noValidate className="mt-8 space-y-4">
            <Field label="Work email" htmlFor="email" error={errors.email}>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
            </Field>
            <Field label="Password" htmlFor="password" error={errors.password}>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
            </Field>
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              {busy ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
          <div className="mt-6 flex gap-2.5 rounded-lg border border-dashed border-warning/70 bg-accent p-3 text-[12.5px] text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-warning-strong" />
            <p>
              <span className="font-medium text-foreground">Demo mode:</span> any email and password will work. Use a team member’s email (for example{' '}
              <span className="font-mono text-[11.5px]">ananya.iyer@lumensled.example</span>) to sign in as them.
            </p>
          </div>
        </div>
        <p className="text-[12px] text-muted-foreground">© {new Date().getFullYear()} Lumens LED. Prototype for client review.</p>
      </div>
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        <Img mediaId="m-warehouse-aisle" width={1400} className="absolute inset-0 opacity-70" eager />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute inset-0 glow-amber opacity-40 mix-blend-screen" />
        <div className="absolute right-12 bottom-12 left-12 text-paper">
          <p className="text-[13px] font-medium tracking-wide text-primary uppercase">Lumens LED admin</p>
          <p className="mt-3 max-w-md text-3xl leading-tight font-semibold tracking-tight">
            One place for your catalogue, your content and every enquiry.
          </p>
        </div>
      </div>
    </div>
  )
}
