import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Enquiry } from '@/data/types'
import { cn } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'

type FieldName = 'name' | 'email' | 'phone' | 'company' | 'message'
type Values = Record<FieldName, string>
type Errors = Partial<Record<FieldName, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const MIN_PHONE_DIGITS = 10
const MAX_PHONE_DIGITS = 13
const MIN_MESSAGE_LENGTH = 10
const SUBMIT_DELAY_MS = 700

function validate(v: Values): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = 'Please tell us your name'
  if (!v.email.trim()) e.email = 'Email is required'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter a valid email address'
  const digits = v.phone.replace(/\D/g, '')
  if (!digits) e.phone = 'Phone number is required'
  else if (digits.length < MIN_PHONE_DIGITS || digits.length > MAX_PHONE_DIGITS) e.phone = 'Enter a 10-digit mobile or full number with code'
  if (v.message.trim().length < MIN_MESSAGE_LENGTH) e.message = 'Add a few words about your requirement'
  return e
}

/** Public enquiry form; writes to the shared demo store so it lands in the admin inbox. */
export function EnquiryForm({
  productId = null,
  defaultMessage = '',
  source,
  submitLabel = 'Send enquiry',
  dense,
  idPrefix = 'enq',
}: {
  productId?: string | null
  defaultMessage?: string
  source: Enquiry['source']
  submitLabel?: string
  dense?: boolean
  idPrefix?: string
}) {
  const submitEnquiry = useDemoStore((s) => s.submitEnquiry)
  const [values, setValues] = useState<Values>({ name: '', email: '', phone: '', company: '', message: defaultMessage })
  const [honeypot, setHoneypot] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<string | null>(null)

  const set = (k: FieldName) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = validate(values)
    setErrors(next)
    const firstInvalid = (Object.keys(next) as FieldName[])[0]
    if (firstInvalid) {
      document.getElementById(`${idPrefix}-${firstInvalid}`)?.focus()
      return
    }
    setBusy(true)
    window.setTimeout(() => {
      // Bots fill the hidden field: show the same success UI but never store the submission.
      if (honeypot.trim()) {
        setDone('ENQ-RECEIVED')
      } else {
        const enquiry = submitEnquiry({ ...values, productId, source })
        setDone(enquiry.number)
      }
      setBusy(false)
    }, SUBMIT_DELAY_MS)
  }

  if (done) {
    return (
      <div className="flex flex-col items-center py-6 text-center" role="status" aria-live="polite">
        <div className="relative mb-4">
          <div className="absolute inset-0 -m-4 rounded-full bg-primary/30 blur-xl" />
          <CheckCircle2 className="relative size-12 text-amber-strong" />
        </div>
        <h3 className="text-lg font-semibold tracking-tight">Thank you, we’ve got it</h3>
        <p className="mt-1 text-sm text-muted-foreground">Your enquiry reference is</p>
        <p className="mt-2 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-lg font-semibold tracking-wide text-ink">{done}</p>
        <p className="mt-4 max-w-xs text-[13px] text-muted-foreground">A lighting specialist will contact you within one working day. Please quote this number in any follow-up.</p>
        <Button
          variant="outline"
          className="mt-5"
          onClick={() => {
            setDone(null)
            setValues({ name: '', email: '', phone: '', company: '', message: defaultMessage })
          }}
        >
          Send another enquiry
        </Button>
      </div>
    )
  }

  const field = (k: FieldName, label: string, props: React.ComponentProps<'input'> = {}, required = true) => {
    const id = `${idPrefix}-${k}`
    return (
      <div className="space-y-1.5">
        <Label htmlFor={id}>
          {label}
          {required ? <span className="text-destructive" aria-hidden>*</span> : <span className="text-[12px] font-normal text-muted-foreground">(optional)</span>}
        </Label>
        <Input
          id={id}
          name={k}
          value={values[k]}
          onChange={set(k)}
          aria-invalid={!!errors[k]}
          aria-describedby={errors[k] ? `${id}-error` : undefined}
          className="h-10 bg-background"
          {...props}
        />
        <FieldError id={`${id}-error`} message={errors[k]} />
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className={cn('grid gap-4', !dense && 'sm:grid-cols-2')}>
        {field('name', 'Full name', { autoComplete: 'name' })}
        {field('company', 'Company', { autoComplete: 'organization' }, false)}
        {field('email', 'Work email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
        {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '+91' })}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-message`}>
          Your requirement<span className="text-destructive" aria-hidden>*</span>
        </Label>
        <Textarea
          id={`${idPrefix}-message`}
          name="message"
          rows={dense ? 4 : 5}
          value={values.message}
          onChange={set('message')}
          placeholder="Quantities, site type, mounting height, timelines…"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${idPrefix}-message-error` : undefined}
          className="bg-background"
        />
        <FieldError id={`${idPrefix}-message-error`} message={errors.message} />
      </div>
      {/* Honeypot: hidden from people and assistive tech, attractive to bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input id={`${idPrefix}-website`} name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : <Send />}
        {busy ? 'Sending…' : submitLabel}
      </Button>
      <p className="text-center text-[12px] text-muted-foreground">We reply within one working day. No spam, ever.</p>
    </form>
  )
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="flex items-center gap-1 text-[12.5px] text-destructive">
      <AlertCircle className="size-3.5" /> {message}
    </p>
  )
}
