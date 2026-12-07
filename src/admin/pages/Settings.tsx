import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LogoMark } from '@/components/Logo'
import { SampleBadge } from '@/components/SampleBadge'
import { SocialIcon, type SocialName } from '@/components/SocialIcons'
import type { Address, SiteSettings } from '@/data/types'
import { uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { Field } from '../components/Field'
import { fakeSave, useDraft } from '../components/hooks'
import { PageHeader } from '../components/PageHeader'
import { SaveBar } from '../components/SaveBar'
import { TagsInput } from '../components/TagsInput'
import { EMAIL_RE, Section } from '../secondary/kit'

const META_TITLE_MAX = 60
const META_DESC_MAX = 160
const SOCIALS: { key: keyof SiteSettings['social']; label: string; icon: SocialName }[] = [
  { key: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { key: 'youtube', label: 'YouTube', icon: 'youtube' },
  { key: 'instagram', label: 'Instagram', icon: 'instagram' },
  { key: 'x', label: 'X (Twitter)', icon: 'x' },
]

type Errors = Partial<Record<'siteName' | 'salesEmail' | 'supportEmail' | 'notificationEmails', string>>

export default function AdminSettingsPage() {
  const settings = useDemoStore((s) => s.settings)
  const updateSettings = useDemoStore((s) => s.updateSettings)
  const log = useDemoStore((s) => s.log)
  const { draft, setDraft, patch, dirty, discard, commit } = useDraft(settings)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  const setAddress = (id: string, p: Partial<Address>) => patch({ addresses: draft.addresses.map((a) => (a.id === id ? { ...a, ...p } : a)) })

  const save = async () => {
    const e: Errors = {}
    if (!draft.siteName.trim()) e.siteName = 'Site name is required'
    if (!EMAIL_RE.test(draft.salesEmail)) e.salesEmail = 'Enter a valid email'
    if (!EMAIL_RE.test(draft.supportEmail)) e.supportEmail = 'Enter a valid email'
    const bad = draft.notificationEmails.filter((m) => !EMAIL_RE.test(m))
    if (bad.length) e.notificationEmails = `Not a valid email: ${bad.join(', ')}`
    else if (!draft.notificationEmails.length) e.notificationEmails = 'Add at least one address so enquiries reach someone'
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error('Please fix the highlighted fields')
      return
    }
    setSaving(true)
    await fakeSave()
    updateSettings(draft)
    commit(draft)
    setSaving(false)
    log('updated site settings', 'Settings', '/admin/settings')
    toast.success('Settings saved', { description: 'The website now shows the updated details.' })
  }

  return (
    <>
      <PageHeader title="Settings" description="Company details, contact information and defaults used across the website." />
      <div className="mx-auto max-w-4xl space-y-6">
        <Section title="General">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Site name" htmlFor="s-name" required error={errors.siteName}>
              <Input id="s-name" value={draft.siteName} aria-invalid={!!errors.siteName} onChange={(e) => patch({ siteName: e.target.value })} />
            </Field>
            <Field label="Tagline" htmlFor="s-tagline">
              <Input id="s-tagline" value={draft.tagline} onChange={(e) => patch({ tagline: e.target.value })} />
            </Field>
            <Field label="Logo text" htmlFor="s-logo" hint="Shown next to the logo mark in the header.">
              <Input id="s-logo" value={draft.logoText} onChange={(e) => patch({ logoText: e.target.value })} />
            </Field>
            <div className="space-y-1.5">
              <Label>Logo preview</Label>
              <div className="flex h-14 items-center gap-2.5 rounded-lg border bg-muted/30 px-3">
                <LogoMark className="size-11" />
                <span className="font-semibold">
                  {draft.logoText || draft.siteName}
                  <span className="text-primary"> LED</span>
                </span>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Contact" description="Shown in the header, footer and Contact page." action={<SampleBadge />}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Sales email" htmlFor="s-sales" required error={errors.salesEmail}>
              <Input id="s-sales" type="email" value={draft.salesEmail} aria-invalid={!!errors.salesEmail} onChange={(e) => patch({ salesEmail: e.target.value })} />
            </Field>
            <Field label="Support email" htmlFor="s-support" required error={errors.supportEmail}>
              <Input id="s-support" type="email" value={draft.supportEmail} aria-invalid={!!errors.supportEmail} onChange={(e) => patch({ supportEmail: e.target.value })} />
            </Field>
            <Field label="Phone" htmlFor="s-phone">
              <Input id="s-phone" type="tel" value={draft.phone} onChange={(e) => patch({ phone: e.target.value })} />
            </Field>
            <Field label="WhatsApp" htmlFor="s-wa">
              <Input id="s-wa" type="tel" value={draft.whatsapp} onChange={(e) => patch({ whatsapp: e.target.value })} />
            </Field>
          </div>
        </Section>

        <Section
          title="Addresses"
          description="Offices and plants listed on the Contact page."
          action={
            <div className="flex items-center gap-2">
              <SampleBadge />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDraft((d) => ({ ...d, addresses: [...d.addresses, { id: uid('ad'), label: '', lines: '', city: '', phone: '' }] }))}
              >
                <Plus /> Add
              </Button>
            </div>
          }
        >
          {draft.addresses.length === 0 && <p className="text-[13px] text-muted-foreground">No addresses. Add at least one for the Contact page.</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {draft.addresses.map((a, i) => (
              <div key={a.id} className="space-y-3 rounded-lg border bg-muted/20 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-muted-foreground">Address {i + 1}</span>
                  <Button variant="ghost" size="icon-sm" onClick={() => patch({ addresses: draft.addresses.filter((x) => x.id !== a.id) })} aria-label={`Remove address ${i + 1}`}>
                    <Trash2 />
                  </Button>
                </div>
                <Field label="Label" htmlFor={`ad-l-${a.id}`}>
                  <Input id={`ad-l-${a.id}`} value={a.label} onChange={(e) => setAddress(a.id, { label: e.target.value })} placeholder="e.g. Mumbai sales office" />
                </Field>
                <Field label="Street" htmlFor={`ad-s-${a.id}`}>
                  <Textarea id={`ad-s-${a.id}`} rows={2} value={a.lines} onChange={(e) => setAddress(a.id, { lines: e.target.value })} />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="City & PIN" htmlFor={`ad-c-${a.id}`}>
                    <Input id={`ad-c-${a.id}`} value={a.city} onChange={(e) => setAddress(a.id, { city: e.target.value })} />
                  </Field>
                  <Field label="Phone" htmlFor={`ad-p-${a.id}`}>
                    <Input id={`ad-p-${a.id}`} type="tel" value={a.phone} onChange={(e) => setAddress(a.id, { phone: e.target.value })} />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Social links">
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIALS.map((s) => (
              <Field key={s.key} label={s.label} htmlFor={`so-${s.key}`}>
                <div className="relative">
                  <SocialIcon name={s.icon} className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input id={`so-${s.key}`} type="url" className="pl-9" value={draft.social[s.key]} onChange={(e) => patch({ social: { ...draft.social, [s.key]: e.target.value } })} />
                </div>
              </Field>
            ))}
          </div>
        </Section>

        <Section title="Default SEO" description="Used on pages that don't set their own meta tags.">
          <Field label="Meta title" htmlFor="seo-t" count={draft.defaultSeo.metaTitle.length} max={META_TITLE_MAX}>
            <Input id="seo-t" value={draft.defaultSeo.metaTitle} onChange={(e) => patch({ defaultSeo: { ...draft.defaultSeo, metaTitle: e.target.value } })} />
          </Field>
          <Field label="Meta description" htmlFor="seo-d" count={draft.defaultSeo.metaDescription.length} max={META_DESC_MAX}>
            <Textarea id="seo-d" rows={3} value={draft.defaultSeo.metaDescription} onChange={(e) => patch({ defaultSeo: { ...draft.defaultSeo, metaDescription: e.target.value } })} />
          </Field>
        </Section>

        <Section title="Enquiry notifications" description="Every new website enquiry is emailed to these addresses.">
          <Field label="Notification emails" htmlFor="s-notify" error={errors.notificationEmails} hint="Press Enter after each address.">
            <TagsInput id="s-notify" value={draft.notificationEmails} onChange={(notificationEmails) => patch({ notificationEmails })} placeholder="name@lumensled.example" />
          </Field>
        </Section>
      </div>
      <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={discard} saveLabel="Save settings" />
    </>
  )
}
