import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { SyncProvider, useSync } from '@/engine/SyncProvider'
import { useSwipeNavigate } from '@/hooks/useSwipeNavigate'
import { getDeck, loadDeckSlides } from '@/lib/deck-scanner'
import { cn } from '@/lib/utils'
import type { SlideDefinition } from '@/types'

function vibrate(pattern: number | number[]) {
  if ('vibrate' in navigator) navigator.vibrate(pattern)
}

function RemoteControls({ slides, deckTitle }: { slides: SlideDefinition[]; deckTitle?: string }) {
  const { slideIndex, fragmentIndex, next, prev, canControl } = useSync()
  const [lastIndex, setLastIndex] = useState(slideIndex)
  const controlRef = useRef<HTMLDivElement>(null)

  const currentSlide = slides[slideIndex]
  const fragmentSteps = currentSlide?.fragments ?? 0
  const atStart = slideIndex === 0 && fragmentIndex === 0
  const atEnd =
    slideIndex >= slides.length - 1 &&
    (fragmentSteps === 0 || fragmentIndex >= fragmentSteps)

  const handlePrev = useCallback(() => {
    if (!canControl || atStart) {
      vibrate([20, 40, 20])
      return
    }
    prev()
  }, [atStart, canControl, prev])

  const handleNext = useCallback(() => {
    if (!canControl || atEnd) {
      vibrate([20, 40, 20])
      return
    }
    next()
  }, [atEnd, canControl, next])

  useSwipeNavigate(controlRef, {
    onSwipeLeft: handleNext,
    onSwipeRight: handlePrev,
    enabled: canControl,
  })

  useEffect(() => {
    if (slideIndex !== lastIndex) {
      vibrate(30)
      setLastIndex(slideIndex)
    }
  }, [slideIndex, lastIndex])

  const stepLabel =
    fragmentSteps > 0 ? ` · step ${fragmentIndex + 1}/${fragmentSteps + 1}` : ''

  return (
    <div
      ref={controlRef}
      className="flex h-dvh flex-col overflow-hidden bg-background text-foreground touch-manipulation"
      style={{ touchAction: 'manipulation' }}
    >
      <header className="shrink-0 border-b border-border px-4 py-3 text-center">
        {deckTitle && (
          <p className="truncate text-xs text-muted-foreground">{deckTitle}</p>
        )}
        <div className="mt-1 flex items-center justify-center gap-2">
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
              canControl
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
            )}
          >
            {canControl ? 'Connected' : 'Waiting…'}
          </span>
          <span className="text-lg font-bold">
            {slideIndex + 1} / {slides.length}
          </span>
        </div>
        <p className="mt-1 truncate text-sm font-medium leading-tight">
          {currentSlide?.id ?? '—'}
          {stepLabel && <span className="font-normal text-muted-foreground">{stepLabel}</span>}
        </p>
      </header>

      <div className="flex min-h-0 flex-1 items-stretch gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button
          variant="secondary"
          size="lg"
          className="h-full min-h-0 flex-1 flex-col gap-1 text-xl"
          onClick={handlePrev}
          disabled={!canControl}
        >
          <ChevronLeft className="h-7 w-7" />
          Prev
        </Button>
        <Button
          size="lg"
          className="h-full min-h-0 flex-1 flex-col gap-1 text-xl"
          onClick={handleNext}
          disabled={!canControl}
        >
          <ChevronRight className="h-7 w-7" />
          Next
        </Button>
      </div>
    </div>
  )
}

export function Remote() {
  const { sessionId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const deckId = searchParams.get('deck') ?? ''
  const deck = getDeck(deckId)
  const [slides, setSlides] = useState<SlideDefinition[]>([])

  useEffect(() => {
    if (deckId) loadDeckSlides(deckId).then(setSlides)
  }, [deckId])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const slideCount = useMemo(() => slides.length, [slides])

  if (!deckId) {
    return (
      <div className="flex h-dvh items-center justify-center overflow-hidden p-6">
        Missing deck parameter.
      </div>
    )
  }

  if (slides.length === 0) {
    return (
      <div className="flex h-dvh items-center justify-center overflow-hidden p-6">
        Loading…
      </div>
    )
  }

  return (
    <SyncProvider
      deckId={deckId}
      role="remote"
      slideCount={slideCount}
      slideFragments={slides.map((s) => s.fragments ?? 0)}
      sessionId={sessionId}
    >
      <RemoteControls slides={slides} deckTitle={deck?.title} />
    </SyncProvider>
  )
}
