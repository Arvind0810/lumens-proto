import { useMemo, useState } from 'react'
import { useDemoStore } from '@/store/demo-store'

export function useCurrentUser() {
  const id = useDemoStore((s) => s.sessionUserId)
  const users = useDemoStore((s) => s.users)
  const roles = useDemoStore((s) => s.roles)
  return useMemo(() => {
    const user = users.find((u) => u.id === id) ?? users[0]
    return { user, role: roles.find((r) => r.id === user.roleId) }
  }, [id, users, roles])
}

export function useUserLookup() {
  const users = useDemoStore((s) => s.users)
  return useMemo(() => new Map(users.map((u) => [u.id, u])), [users])
}

/**
 * Local editable copy of a record with dirty tracking against the last saved
 * snapshot. `reset` re-baselines after a save.
 */
export function useDraft<T>(initial: T) {
  const [saved, setSaved] = useState(initial)
  const [draft, setDraft] = useState(initial)
  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft])
  return {
    draft,
    setDraft,
    patch: (p: Partial<T>) => setDraft((d) => ({ ...d, ...p })),
    dirty,
    discard: () => setDraft(saved),
    commit: (next: T) => {
      setSaved(next)
      setDraft(next)
    },
  }
}

const SAVE_LATENCY_MS = 500
export const fakeSave = () => new Promise<void>((r) => window.setTimeout(r, SAVE_LATENCY_MS))
