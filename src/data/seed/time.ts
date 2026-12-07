const DAY_MS = 86_400_000

/** ISO timestamp n days before now, at a stable working-hours time of day. */
export function daysAgo(n: number, hour = 11, minute = 0): string {
  const d = new Date(Date.now() - n * DAY_MS)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

export function daysFromNow(n: number): string {
  return daysAgo(-n, 10)
}

export function hoursAgo(n: number): string {
  return new Date(Date.now() - n * 3_600_000).toISOString()
}
