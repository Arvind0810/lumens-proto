import { FlaskConical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Tooltip } from '@/components/ui/tooltip'

/** Flags placeholder company facts (addresses, numbers, client names) the client must replace. */
export function SampleBadge({ className, label = 'Sample' }: { className?: string; label?: string }) {
  return (
    <Tooltip content="Placeholder content for the demo. Replace with real company details.">
      <span
        tabIndex={0}
        className={cn(
          'inline-flex shrink-0 cursor-help items-center gap-1 rounded-full border border-dashed border-warning/80 bg-warning/15 px-1.5 py-px align-middle text-[10px] font-medium tracking-wide text-warning-strong uppercase',
          className,
        )}
      >
        <FlaskConical className="size-2.5" aria-hidden />
        {label}
      </span>
    </Tooltip>
  )
}
