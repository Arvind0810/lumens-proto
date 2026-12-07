import type { EnquiryStatus, PublishStatus } from '@/data/types'
import { Badge } from '@/components/ui/badge'

export const ENQUIRY_STATUS: Record<EnquiryStatus, { label: string; variant: 'info' | 'warning' | 'success' | 'muted' | 'destructive'; dot: string }> = {
  new: { label: 'New', variant: 'info', dot: 'bg-info' },
  in_progress: { label: 'In progress', variant: 'warning', dot: 'bg-primary' },
  quoted: { label: 'Quoted', variant: 'success', dot: 'bg-success' },
  closed: { label: 'Closed', variant: 'muted', dot: 'bg-muted-foreground' },
  spam: { label: 'Spam', variant: 'destructive', dot: 'bg-destructive' },
}

export const ENQUIRY_STATUSES = Object.keys(ENQUIRY_STATUS) as EnquiryStatus[]

export function EnquiryStatusBadge({ status }: { status: EnquiryStatus }) {
  const meta = ENQUIRY_STATUS[status]
  return (
    <Badge variant={meta.variant}>
      <span className={`size-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </Badge>
  )
}

export function PublishBadge({ status }: { status: PublishStatus }) {
  return status === 'published' ? (
    <Badge variant="success">
      <span className="size-1.5 rounded-full bg-success" />
      Published
    </Badge>
  ) : (
    <Badge variant="muted">
      <span className="size-1.5 rounded-full bg-muted-foreground" />
      Draft
    </Badge>
  )
}
