import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

/** Right-hand drawer used for the simpler create/edit forms. */
export function FormSheet({
  open,
  onClose,
  title,
  description,
  onSave,
  saveLabel = 'Save',
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  onSave: () => void
  saveLabel?: string
  children: ReactNode
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="sm:max-w-lg">
        <div className="border-b px-5 py-4 pr-12">
          <SheetTitle className="text-base font-semibold">{title}</SheetTitle>
          {description && <SheetDescription className="text-[12.5px] text-muted-foreground">{description}</SheetDescription>}
        </div>
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={(e) => {
            e.preventDefault()
            onSave()
          }}
          noValidate
        >
          <div className="flex-1 space-y-4 overflow-y-auto p-5">{children}</div>
          <div className="flex justify-end gap-2 border-t p-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{saveLabel}</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
