import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNowStrict, isBefore, startOfDay } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

export const fmtDate = (iso: string) => format(new Date(iso), 'd MMM yyyy')
export const fmtDateTime = (iso: string) => format(new Date(iso), 'd MMM yyyy, h:mm a')
export const fmtShort = (iso: string) => format(new Date(iso), 'd MMM')
export const fmtRelative = (iso: string) => `${formatDistanceToNowStrict(new Date(iso))} ago`

/** A follow-up is overdue once its day has passed. */
export const isOverdue = (iso: string | null) => !!iso && isBefore(new Date(iso), startOfDay(new Date()))

export function fmtBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

export const fmtNumber = (n: number) => n.toLocaleString('en-IN')

const RECENT_WINDOW_MS = 3_600_000
/** True for timestamps within the last hour, used to highlight fresh enquiries. */
export const isRecent = (iso: string) => Date.now() - new Date(iso).getTime() < RECENT_WINDOW_MS
