import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Sticky bottom bar; Save is enabled only when the form is dirty. */
export function SaveBar({
  dirty,
  saving,
  onSave,
  onDiscard,
  saveLabel = 'Save changes',
  extra,
}: {
  dirty: boolean
  saving?: boolean
  onSave: () => void
  onDiscard: () => void
  saveLabel?: string
  extra?: React.ReactNode
}) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-8 border-t bg-background/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        <p className={cn('flex items-center gap-2 text-[13px]', dirty ? 'text-foreground' : 'text-muted-foreground')}>
          <span className={cn('size-2 rounded-full', dirty ? 'bg-primary shadow-[0_0_8px] shadow-primary' : 'bg-success')} />
          {dirty ? 'You have unsaved changes' : 'All changes saved'}
        </p>
        <div className="flex items-center gap-2">
          {extra}
          <Button variant="ghost" onClick={onDiscard} disabled={!dirty || saving}>
            Discard
          </Button>
          <Button onClick={onSave} disabled={!dirty || saving}>
            {saving && <Loader2 className="animate-spin" />}
            {saveLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
