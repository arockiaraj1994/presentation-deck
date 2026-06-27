import { useEffect, useRef, useState, type ReactNode } from 'react'

export const STAGE_WIDTH = 1280
export const STAGE_HEIGHT = 720

/**
 * Renders children inside a fixed 1280×720 design space and uniformly scales it
 * to fit the parent (letterboxed). Lets slides use pixel-precise absolute layout
 * while staying responsive on any screen.
 */
export function Stage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const { width, height } = el.getBoundingClientRect()
      setScale(Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={ref} className="flex h-full w-full items-center justify-center overflow-hidden">
      <div
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'center',
          flex: 'none',
        }}
      >
        {children}
      </div>
    </div>
  )
}
