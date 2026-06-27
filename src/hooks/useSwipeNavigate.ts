import { useEffect, useRef, type RefObject } from 'react'

interface SwipeNavigateOptions {
  onSwipeLeft: () => void
  onSwipeRight: () => void
  enabled?: boolean
  threshold?: number
  maxVerticalDrift?: number
}

export function useSwipeNavigate<T extends HTMLElement>(
  ref: RefObject<T | null>,
  {
    onSwipeLeft,
    onSwipeRight,
    enabled = true,
    threshold = 60,
    maxVerticalDrift = 40,
  }: SwipeNavigateOptions,
) {
  const optionsRef = useRef({ onSwipeLeft, onSwipeRight, enabled, threshold, maxVerticalDrift })
  optionsRef.current = { onSwipeLeft, onSwipeRight, enabled, threshold, maxVerticalDrift }

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let start: { x: number; y: number } | null = null

    const onTouchStart = (e: TouchEvent) => {
      if (!optionsRef.current.enabled) return
      const touch = e.touches[0]
      if (!touch) return
      start = { x: touch.clientX, y: touch.clientY }
    }

    const onTouchEnd = (e: TouchEvent) => {
      const opts = optionsRef.current
      if (!opts.enabled || !start) return
      const touch = e.changedTouches[0]
      if (!touch) return

      const dx = touch.clientX - start.x
      const dy = touch.clientY - start.y
      start = null

      if (Math.abs(dy) > opts.maxVerticalDrift) return
      if (Math.abs(dx) < opts.threshold) return

      if (dx < 0) opts.onSwipeLeft()
      else opts.onSwipeRight()
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })

    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
    }
  }, [ref])
}
