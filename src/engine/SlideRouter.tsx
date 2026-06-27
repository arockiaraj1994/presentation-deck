import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { SlideDefinition } from '@/types'
import { cn } from '@/lib/utils'
import { clampPosition, stepBackward, stepForward, type SlidePosition } from '@/lib/navigation'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { FragmentProvider } from './FragmentContext'
import { Stage } from './Stage'
import { useSync, useSyncOptional } from './SyncProvider'
import { PresentationTimer } from '@/components/PresentationTimer'
import { useAutoPresentationFullscreen } from '@/lib/fullscreen'

interface SlideRouterProps {
  slides: SlideDefinition[]
  showProgress?: boolean
  /** Countdown timer — minutes from deck `timer` config. */
  timerMinutes?: number
  /** Request fullscreen when the presentation window opens (present mode). */
  autoFullscreen?: boolean
  qrUrl?: string
  /** Initial slide index for the local (no-sync) path, e.g. from a `?slide=` deep link. */
  initialSlide?: number
  /** Sync the current index back to the URL (`?slide=`) — only meaningful in no-sync mode. */
  syncUrl?: boolean
  children?: ReactNode
}

export function SlideRouter({
  slides,
  showProgress = true,
  timerMinutes,
  autoFullscreen = false,
  initialSlide = 0,
  syncUrl = false,
  children,
}: SlideRouterProps) {
  const sync = useSyncOptional()
  const reduced = useReducedMotion()
  const counts = useMemo(() => slides.map((s) => s.fragments ?? 0), [slides])
  const [localPos, setLocalPos] = useState<SlidePosition>({
    slideIndex: initialSlide,
    fragmentIndex: 0,
  })
  const [overview, setOverview] = useState(false)
  const [blank, setBlank] = useState<'black' | 'white' | null>(null)

  useAutoPresentationFullscreen(autoFullscreen)

  const slideIndex = sync?.slideIndex ?? localPos.slideIndex
  const fragmentIndex = sync?.fragmentIndex ?? localPos.fragmentIndex
  const current = slides[slideIndex]

  const posRef = useRef<SlidePosition>({ slideIndex, fragmentIndex })
  posRef.current = { slideIndex, fragmentIndex }

  const navigate = useCallback(
    (index: number, fragment = 0) => {
      if (sync) sync.goTo(index, fragment)
      else setLocalPos(clampPosition({ slideIndex: index, fragmentIndex: fragment }, counts))
    },
    [sync, counts],
  )

  // Direction step that works whether or not a sync session is driving us.
  const go = useCallback(
    (dir: 1 | -1) => {
      if (sync) {
        if (dir > 0) sync.next()
        else sync.prev()
      } else {
        setLocalPos((p) => (dir > 0 ? stepForward(p, counts) : stepBackward(p, counts)))
      }
    },
    [sync, counts],
  )

  // Local arrow navigation (only when not driven by a sync session).
  useEffect(() => {
    if (sync) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        setLocalPos((p) => stepForward(p, counts))
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setLocalPos((p) => stepBackward(p, counts))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sync, counts])

  // Command keys: fullscreen, overview, blackout/whiteout, jump-to-number.
  const jumpBuffer = useRef('')
  const jumpTimer = useRef<number | undefined>(undefined)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing =
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      if (e.key === 'Escape') {
        e.preventDefault()
        setOverview((o) => !o)
        return
      }
      if (typing) return
      if (e.key === 'f' && !e.metaKey && !e.ctrlKey) {
        if (!document.fullscreenElement) void document.documentElement.requestFullscreen()
        else void document.exitFullscreen()
        return
      }
      if (e.key === 'b' || e.key === 'B') {
        setBlank((v) => (v === 'black' ? null : 'black'))
        return
      }
      if (e.key === 'w' || e.key === 'W') {
        setBlank((v) => (v === 'white' ? null : 'white'))
        return
      }
      if (/^[0-9]$/.test(e.key)) {
        jumpBuffer.current += e.key
        window.clearTimeout(jumpTimer.current)
        jumpTimer.current = window.setTimeout(() => (jumpBuffer.current = ''), 1200)
        return
      }
      if (e.key === 'Enter' && jumpBuffer.current) {
        const n = Number.parseInt(jumpBuffer.current, 10)
        jumpBuffer.current = ''
        if (n >= 1 && n <= slides.length) {
          navigate(n - 1)
          setOverview(false)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, slides.length])

  // Keep the screen awake during a presentation.
  useEffect(() => {
    const wakeLock = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> }
    }
    if (!wakeLock.wakeLock) return
    let sentinel: { release: () => Promise<void> } | null = null
    let released = false
    const acquire = async () => {
      try {
        sentinel = (await wakeLock.wakeLock!.request('screen')) ?? null
      } catch {
        // ignore — not critical
      }
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !released) void acquire()
    }
    void acquire()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      released = true
      document.removeEventListener('visibilitychange', onVisible)
      void sentinel?.release()
    }
  }, [])

  // Reflect the current slide in the URL for deep-linking (no-sync mode only).
  useEffect(() => {
    if (sync || !syncUrl) return
    const url = new URL(window.location.href)
    url.searchParams.set('slide', String(slideIndex + 1))
    window.history.replaceState(null, '', url)
  }, [sync, syncUrl, slideIndex])

  if (!current) {
    return (
      <div className="flex h-screen items-center justify-center bg-background text-foreground">
        <p>No slides found.</p>
      </div>
    )
  }

  const fragmentSteps = counts[slideIndex] ?? 0
  const slideFraction = fragmentSteps > 0 ? (fragmentIndex + 1) / (fragmentSteps + 1) : 1
  const progress = (slideIndex + slideFraction) / slides.length

  return (
    <div
      className="slide-canvas relative h-screen w-screen overflow-hidden text-foreground"
      onClick={(e) => {
        if (overview || blank) return
        // Click-to-advance, but never hijack a real control on a slide.
        if ((e.target as HTMLElement).closest('button, a, input, textarea, [data-no-advance]')) return
        go(1)
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={reduced ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, x: -24 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          className="h-full w-full"
        >
          <FragmentProvider value={fragmentIndex}>
            <Stage>{current.content}</Stage>
          </FragmentProvider>
        </motion.div>
      </AnimatePresence>

      {showProgress && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-1.5 bg-border/40">
          <div
            className="h-full bg-[var(--deck-accent)] transition-[width] duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
          />
        </div>
      )}

      {timerMinutes != null && timerMinutes > 0 && <PresentationTimer minutes={timerMinutes} />}

      {children}

      {blank && (
        <button
          type="button"
          aria-label="Resume presentation"
          onClick={() => setBlank(null)}
          className={cn(
            'absolute inset-0 z-[60] cursor-pointer',
            blank === 'black' ? 'bg-black' : 'bg-white',
          )}
        />
      )}

      {overview && (
        <SlideOverview
          slides={slides}
          currentIndex={slideIndex}
          onSelect={(i) => {
            navigate(i)
            setOverview(false)
          }}
          onClose={() => setOverview(false)}
        />
      )}
    </div>
  )
}

interface SlideOverviewProps {
  slides: SlideDefinition[]
  currentIndex: number
  onSelect: (index: number) => void
  onClose: () => void
}

function SlideOverview({ slides, currentIndex, onSelect, onClose }: SlideOverviewProps) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const items = slides
    .map((slide, index) => ({ slide, index }))
    .filter(({ slide }) => !q || slide.id.toLowerCase().includes(q))

  return (
    <div className="slide-canvas absolute inset-0 z-50 flex flex-col overflow-y-auto">
      <div className="flex items-center justify-between gap-4 px-8 py-6">
        <h2 className="text-2xl font-bold text-foreground">Slide overview</h2>
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter slides…"
          className="ml-auto w-64 rounded-full border border-border bg-card px-4 py-2 text-sm outline-none focus:border-[var(--deck-accent)]"
        />
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-[var(--deck-accent-soft)] px-5 py-2 text-sm font-semibold text-[var(--deck-accent)]"
        >
          Esc to close
        </button>
      </div>
      <div className="flex flex-wrap content-start gap-6 px-8 pb-10">
        {items.map(({ slide, index }) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => onSelect(index)}
            className={cn(
              'group relative w-72 shrink-0 overflow-hidden rounded-xl border bg-card text-left shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]',
              index === currentIndex
                ? 'border-[var(--deck-accent)] ring-2 ring-[var(--deck-accent)]'
                : 'border-border/60',
            )}
          >
            <div className="relative aspect-video w-full overflow-hidden bg-background">
              <div
                className="pointer-events-none absolute left-0 top-0 origin-top-left"
                style={{ width: 1280, height: 720, transform: 'scale(0.225)' }}
              >
                {slide.content}
              </div>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-sm font-medium text-muted-foreground">{slide.id}</span>
              <span className="rounded-full bg-[var(--deck-accent-soft)] px-2 py-0.5 text-xs font-semibold text-[var(--deck-accent)]">
                {index + 1}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

interface SlideControlsProps {
  className?: string
}

export function SlideControls({ className }: SlideControlsProps) {
  const { prev, next, slideIndex, canControl } = useSync()
  if (!canControl) return null

  return (
    <div className={className}>
      <button
        type="button"
        onClick={prev}
        className="rounded-lg bg-black/40 px-4 py-2 text-white backdrop-blur hover:bg-black/60"
      >
        Prev
      </button>
      <span className="px-3 text-white">{slideIndex + 1}</span>
      <button
        type="button"
        onClick={next}
        className="rounded-lg bg-black/40 px-4 py-2 text-white backdrop-blur hover:bg-black/60"
      >
        Next
      </button>
    </div>
  )
}

export function getSlideNotes(slides: SlideDefinition[], index: number): string | undefined {
  return slides[index]?.notes
}

export function getAdjacentSlides(slides: SlideDefinition[], index: number) {
  return {
    current: slides[index],
    next: slides[index + 1],
    prev: slides[index - 1],
  }
}
