import { useEffect, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

const SIMULATED_LATENCY_MS = 420

/** Simulates a network round-trip so skeleton states are visible in the demo. */
export function useFakeLoading(ms = SIMULATED_LATENCY_MS) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = window.setTimeout(() => setLoading(false), ms)
    return () => window.clearTimeout(t)
  }, [ms])
  return loading
}

export function TableSkeleton({ rows = 8, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="divide-y" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex items-center gap-4 px-4 py-3">
          <Skeleton className="size-9 rounded-lg" />
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={c} className="h-3.5" style={{ width: `${[28, 14, 12, 10, 9][c % 5]}%` }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function CardsSkeleton({ count = 4, className = 'h-28' }: { count?: number; className?: string }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={`rounded-xl ${className}`} />
      ))}
    </>
  )
}
