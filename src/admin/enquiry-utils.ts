import type { Enquiry, EnquiryStatus } from '@/data/types'
import { isOverdue } from '@/lib/utils'

export const OPEN_STATUSES: EnquiryStatus[] = ['new', 'in_progress', 'quoted']

/** A follow-up only counts as overdue while the enquiry is still open. */
export function followUpIsOverdue(e: Enquiry) {
  return OPEN_STATUSES.includes(e.status) && isOverdue(e.followUpAt)
}
