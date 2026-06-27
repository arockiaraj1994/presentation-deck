import { useEffect, useState } from 'react'
import { cn, formatDuration } from '@/lib/utils'

interface PresentationTimerProps {
  minutes: number
  className?: string
}

export function PresentationTimer({ minutes, className }: PresentationTimerProps) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => window.clearInterval(id)
  }, [])

  const targetSeconds = minutes * 60
  const remaining = targetSeconds - elapsed
  const over = remaining < 0
  const warn = !over && remaining <= targetSeconds * 0.2

  return (
    <div
      className={cn(
        'pointer-events-none absolute bottom-5 right-6 rounded-full px-5 py-2 font-mono text-sm font-semibold tabular-nums shadow-lg',
        over
          ? 'bg-destructive text-destructive-foreground'
          : warn
            ? 'bg-amber-500 text-white'
            : 'bg-primary text-primary-foreground',
        className,
      )}
      aria-live="polite"
      aria-label={`Time remaining: ${formatDuration(Math.abs(remaining))}`}
    >
      {over ? '+' : ''}
      {formatDuration(Math.abs(remaining))}
    </div>
  )
}
