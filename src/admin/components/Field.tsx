import type { ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

/** Labelled form row with hint, inline error and optional character counter. */
export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  count,
  max,
  className,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  hint?: ReactNode
  required?: boolean
  count?: number
  max?: number
  className?: string
  children: ReactNode
}) {
  const over = max !== undefined && count !== undefined && count > max
  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor={htmlFor}>
          {label}
          {required && <span className="text-destructive" aria-hidden>*</span>}
        </Label>
        {max !== undefined && count !== undefined && (
          <span className={cn('font-mono text-[11px] tabular-nums', over ? 'text-destructive' : 'text-muted-foreground')}>
            {count}/{max}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="flex items-center gap-1 text-[12.5px] text-destructive">
          <AlertCircle className="size-3.5" /> {error}
        </p>
      ) : (
        hint && <p className="text-[12.5px] text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}
