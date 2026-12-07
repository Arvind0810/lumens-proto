import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { toast } from 'sonner'
import { createSeed, type SeedData } from '@/data/seed'
import { formatEnquiryNumber } from '@/data/seed/enquiries'
import type { ActivityItem, Enquiry, EnquiryEvent, EnquiryStatus, MediaItem } from '@/data/types'
import { uid } from '@/lib/utils'

const STORE_KEY = 'lumen-demo-store'
const STORE_VERSION = 6

type CollectionKey = {
  [K in keyof SeedData]: SeedData[K] extends { id: string }[] ? K : never
}[keyof SeedData]
type ItemOf<K extends CollectionKey> = SeedData[K][number]

export interface EnquiryInput {
  name: string
  email: string
  phone: string
  company: string
  city?: string
  message: string
  productId: string | null
  source: Enquiry['source']
}

export interface MediaUse {
  kind: 'product' | 'category' | 'blog' | 'project' | 'facility'
  id: string
  label: string
}

interface DemoState extends SeedData {
  sessionUserId: string | null
  adminTheme: 'light' | 'dark'

  signIn: (email: string) => void
  signOut: () => void
  setAdminTheme: (t: 'light' | 'dark') => void
  resetDemo: () => void

  upsert: <K extends CollectionKey>(key: K, item: ItemOf<K>) => void
  remove: <K extends CollectionKey>(key: K, id: string) => void
  updateSettings: (patch: Partial<SeedData['settings']>) => void
  log: (verb: string, target: string, link?: string) => void

  submitEnquiry: (input: EnquiryInput) => Enquiry
  setEnquiryStatus: (id: string, status: EnquiryStatus, note?: string) => void
  assignEnquiry: (id: string, userId: string | null) => void
  addEnquiryNote: (id: string, text: string) => void
  setEnquiryFollowUp: (id: string, at: string | null) => void
}

/** localStorage wrapper that surfaces quota errors instead of failing silently. */
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name)
    } catch {
      return null
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value)
    } catch (err) {
      console.error('Demo store could not be saved', err)
      toast.error('Browser storage is full', {
        description: 'Changes will last for this session only. Remove some uploaded media or reset the demo.',
        id: 'storage-full',
      })
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name)
    } catch {
      /* storage unavailable: nothing to remove */
    }
  },
}

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => {
      const now = () => new Date().toISOString()
      const actor = () => get().sessionUserId ?? 'u-vikram'

      const patchEnquiry = (id: string, fn: (e: Enquiry) => Enquiry) =>
        set((s) => ({ enquiries: s.enquiries.map((e) => (e.id === id ? fn(e) : e)) }))

      const event = (partial: Omit<EnquiryEvent, 'id' | 'at' | 'byUserId'>): EnquiryEvent => ({
        id: uid('ev'),
        at: now(),
        byUserId: actor(),
        ...partial,
      })

      return {
        ...createSeed(),
        sessionUserId: null,
        adminTheme: 'light',

        signIn: (email) => {
          const match = get().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
          const userId = match?.id ?? 'u-vikram'
          set((s) => ({
            sessionUserId: userId,
            users: s.users.map((u) => (u.id === userId ? { ...u, lastLoginAt: now() } : u)),
          }))
        },
        signOut: () => set({ sessionUserId: null }),
        setAdminTheme: (adminTheme) => set({ adminTheme }),
        resetDemo: () => set((s) => ({ ...createSeed(), sessionUserId: s.sessionUserId, adminTheme: s.adminTheme })),

        upsert: (key, item) =>
          set((s) => {
            const list = s[key] as { id: string }[]
            const exists = list.some((x) => x.id === item.id)
            const next = exists ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]
            return { [key]: next } as Partial<DemoState>
          }),
        remove: (key, id) =>
          set((s) => ({ [key]: (s[key] as { id: string }[]).filter((x) => x.id !== id) }) as Partial<DemoState>),
        updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
        log: (verb, target, link) => {
          const item: ActivityItem = { id: uid('ac'), at: now(), userId: actor(), verb, target, link }
          set((s) => ({ activity: [item, ...s.activity].slice(0, 60) }))
        },

        submitEnquiry: (input) => {
          const number = formatEnquiryNumber(get().nextEnquiryNumber)
          const at = now()
          const enquiry: Enquiry = {
            id: uid('e'),
            number,
            name: input.name.trim(),
            email: input.email.trim(),
            phone: input.phone.trim(),
            company: input.company.trim(),
            city: input.city?.trim() ?? '',
            message: input.message.trim(),
            type: input.productId ? 'product' : 'general',
            productId: input.productId,
            source: input.source,
            status: 'new',
            assigneeId: null,
            followUpAt: null,
            receivedAt: at,
            timeline: [{ id: uid('ev'), kind: 'received', at, byUserId: null, text: input.source }],
          }
          set((s) => ({ enquiries: [enquiry, ...s.enquiries], nextEnquiryNumber: s.nextEnquiryNumber + 1 }))
          return enquiry
        },
        setEnquiryStatus: (id, status, note) => {
          patchEnquiry(id, (e) => {
            if (e.status === status && !note) return e
            const events = [...e.timeline]
            if (e.status !== status) events.push(event({ kind: 'status', from: e.status, to: status }))
            if (note?.trim()) events.push(event({ kind: 'note', text: note.trim() }))
            return { ...e, status, timeline: events }
          })
        },
        assignEnquiry: (id, userId) =>
          patchEnquiry(id, (e) =>
            e.assigneeId === userId
              ? e
              : { ...e, assigneeId: userId, timeline: [...e.timeline, event({ kind: 'assigned', to: userId ?? undefined })] },
          ),
        addEnquiryNote: (id, text) =>
          patchEnquiry(id, (e) => ({ ...e, timeline: [...e.timeline, event({ kind: 'note', text: text.trim() })] })),
        setEnquiryFollowUp: (id, at) =>
          patchEnquiry(id, (e) => ({
            ...e,
            followUpAt: at,
            timeline: [...e.timeline, event({ kind: 'followup', to: at ?? undefined })],
          })),
      }
    },
    {
      name: STORE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => safeStorage),
      // Data shape changed between prototype builds: start clean rather than crash on stale data.
      migrate: () => ({ ...createSeed(), sessionUserId: null, adminTheme: 'light' }) as DemoState,
    },
  ),
)

/** Where a media file is referenced; deletion is blocked while this is non-empty. */
export function findMediaUsage(state: SeedData, media: MediaItem): MediaUse[] {
  const uses: MediaUse[] = []
  state.products.forEach((p) => {
    const used =
      p.images.some((i) => i.mediaId === media.id) ||
      p.documents.some((d) => d.mediaId === media.id) ||
      p.seo.shareImageId === media.id
    if (used) uses.push({ kind: 'product', id: p.id, label: p.name })
  })
  state.categories.forEach((c) => {
    if (c.imageId === media.id || c.seo.shareImageId === media.id) uses.push({ kind: 'category', id: c.id, label: c.name })
  })
  state.blogs.forEach((b) => {
    if (b.coverId === media.id || b.seo.shareImageId === media.id) uses.push({ kind: 'blog', id: b.id, label: b.title })
  })
  state.projects.forEach((p) => {
    if (p.imageIds.includes(media.id)) uses.push({ kind: 'project', id: p.id, label: p.title })
  })
  state.facilities.forEach((f) => {
    if (f.imageIds.includes(media.id)) uses.push({ kind: 'facility', id: f.id, label: f.name })
  })
  return uses
}
