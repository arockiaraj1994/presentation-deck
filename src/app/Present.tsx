import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { DeckThemeProvider } from '@/engine/DeckThemeProvider'
import { SlideRouter } from '@/engine/SlideRouter'
import { SyncProvider } from '@/engine/SyncProvider'
import { getDeck, loadDeckSlides } from '@/lib/deck-scanner'
import { generateSessionId } from '@/lib/utils'
import type { SlideDefinition } from '@/types'

export function Present() {
  const { deckId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session') ?? generateSessionId()
  const isPreview = searchParams.get('preview') === '1'
  const initialSlide = Math.max(0, (Number.parseInt(searchParams.get('slide') ?? '', 10) || 1) - 1)
  const deck = getDeck(deckId)
  const [slides, setSlides] = useState<SlideDefinition[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDeckSlides(deckId)
      .then(setSlides)
      .finally(() => setLoading(false))
  }, [deckId])

  if (!deck) {
    return <div className="flex h-screen items-center justify-center">Deck not found.</div>
  }

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Loading deck…</div>
  }

  const slideFragments = slides.map((s) => s.fragments ?? 0)
  const timerEnabled = deck.timer?.enabled ?? false
  const timerMinutes = timerEnabled ? (deck.timer?.minutes ?? deck.duration_minutes) : undefined

  const content = (
    <DeckThemeProvider theme={deck.theme}>
      <SlideRouter
        slides={slides}
        initialSlide={initialSlide}
        syncUrl
        timerMinutes={timerMinutes}
        autoFullscreen={!isPreview}
      />
    </DeckThemeProvider>
  )

  if (isPreview) {
    return content
  }

  return (
    <SyncProvider
      deckId={deckId}
      role="audience"
      slideCount={slides.length}
      slideFragments={slideFragments}
      sessionId={sessionId}
    >
      {content}
    </SyncProvider>
  )
}
