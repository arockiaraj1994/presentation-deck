import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { DeckThemeProvider } from '@/engine/DeckThemeProvider'
import { getAdjacentSlides, getSlideNotes, SlideRouter } from '@/engine/SlideRouter'
import { SyncProvider, useSync } from '@/engine/SyncProvider'
import { getDeck, loadDeckSlides } from '@/lib/deck-scanner'
import { formatDuration } from '@/lib/utils'
import type { SlideDefinition } from '@/types'

function PresenterPanel({ slides, durationMinutes }: { slides: SlideDefinition[]; durationMinutes: number }) {
  const { slideIndex, fragmentIndex, goTo, connectedClients } = useSync()
  const { current, next } = getAdjacentSlides(slides, slideIndex)
  const notes = getSlideNotes(slides, slideIndex)
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(true)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => window.clearInterval(id)
  }, [running])

  const targetSeconds = durationMinutes * 60
  const remaining = targetSeconds - elapsed
  const over = remaining < 0
  const warn = !over && remaining <= targetSeconds * 0.2
  const remainingClass = over ? 'text-red-400' : warn ? 'text-amber-400' : 'text-muted-foreground'

  return (
    <div className="grid h-screen grid-cols-[1fr_320px] grid-rows-[auto_1fr_auto] gap-4 bg-background p-4 text-foreground">
      <header className="col-span-2 flex items-center justify-between rounded-lg border border-border px-4 py-3">
        <div>
          <p className="text-sm text-muted-foreground">Presenter View</p>
          <p className="font-medium">
            Slide {slideIndex + 1} of {slides.length}
            {fragmentIndex > 0 ? ` · step ${fragmentIndex}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <span>Elapsed: {formatDuration(elapsed)}</span>
          <span className={remainingClass}>
            Remaining: {formatDuration(Math.abs(remaining))}
            {over ? ' over' : ''}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="rounded-md border border-border px-3 py-1 hover:bg-muted/40"
            >
              {running ? 'Pause' : 'Resume'}
            </button>
            <button
              type="button"
              onClick={() => {
                setElapsed(0)
                setRunning(true)
              }}
              className="rounded-md border border-border px-3 py-1 hover:bg-muted/40"
            >
              Reset
            </button>
          </div>
          <span>{connectedClients} connected</span>
        </div>
      </header>

      <section className="overflow-hidden rounded-lg border border-border">
        <div className="border-b border-border px-3 py-2 text-sm font-medium">Current</div>
        <div className="h-[calc(100%-2.5rem)] scale-[0.45] origin-top-left">
          <div className="h-[720px] w-[1280px] bg-background">{current?.content}</div>
        </div>
      </section>

      <aside className="flex flex-col gap-4">
        <div className="rounded-lg border border-border p-4">
          <p className="mb-2 text-sm font-medium text-muted-foreground">Speaker notes</p>
          <p className="text-sm leading-relaxed">{notes ?? 'No notes for this slide.'}</p>
        </div>
        <div className="rounded-lg border border-border p-4">
          <p className="mb-2 text-sm font-medium text-muted-foreground">Next slide</p>
          <div className="scale-[0.2] origin-top-left">
            <div className="h-[720px] w-[1280px] bg-background">{next?.content}</div>
          </div>
        </div>
      </aside>

      <footer className="col-span-2 overflow-x-auto rounded-lg border border-border p-3">
        <div className="flex gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(index)}
              className={`shrink-0 rounded-md border px-3 py-2 text-sm ${
                index === slideIndex
                  ? 'border-[var(--deck-accent)] bg-[var(--deck-accent)]/10'
                  : 'border-border hover:bg-muted/40'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </footer>
    </div>
  )
}

export function Notes() {
  const { deckId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session') ?? ''
  const deck = getDeck(deckId)
  const [slides, setSlides] = useState<SlideDefinition[]>([])

  useEffect(() => {
    loadDeckSlides(deckId).then(setSlides)
  }, [deckId])

  if (!deck || !sessionId) {
    return <div className="flex h-screen items-center justify-center">Missing deck or session.</div>
  }

  return (
    <SyncProvider
      deckId={deckId}
      role="presenter"
      slideCount={slides.length}
      slideFragments={slides.map((s) => s.fragments ?? 0)}
      sessionId={sessionId}
    >
      <DeckThemeProvider theme={deck.theme}>
        <PresenterPanel slides={slides} durationMinutes={deck.duration_minutes} />
        <div className="hidden">
          <SlideRouter slides={slides} showProgress={false} />
        </div>
      </DeckThemeProvider>
    </SyncProvider>
  )
}
