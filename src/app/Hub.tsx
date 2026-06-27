import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Presentation } from 'lucide-react'
import { RemoteQrPanel } from '@/components/RemoteQrPanel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getAllDecks, getDeck } from '@/lib/deck-scanner'
import {
  fetchActiveSession,
  generateSessionId,
  getLanRemoteBase,
  isMobileDevice,
  openPresentationWindow,
  registerPresentationStart,
  type ActivePresentation,
} from '@/lib/utils'
import type { DeckMeta } from '@/types'

export function Hub() {
  const navigate = useNavigate()
  const decks = useMemo(() => getAllDecks(), [])
  const [query, setQuery] = useState('')
  const [localActive, setLocalActive] = useState<ActivePresentation | null>(null)
  const [serverActive, setServerActive] = useState<ActivePresentation | null>(null)
  const [lanBase, setLanBase] = useState('')

  const active = serverActive ?? localActive
  const deckTitle =
    active?.deckTitle ?? (active?.deckId ? getDeck(active.deckId)?.title : undefined) ?? null

  useEffect(() => {
    getLanRemoteBase().then(setLanBase)
  }, [])

  useEffect(() => {
    const poll = () => {
      void fetchActiveSession().then(setServerActive)
    }
    poll()
    const id = window.setInterval(poll, 2000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (!serverActive || !isMobileDevice()) return
    navigate(`/remote/${serverActive.sessionId}?deck=${serverActive.deckId}`, { replace: true })
  }, [navigate, serverActive])

  const filtered = decks.filter((deck) => {
    const haystack = `${deck.title} ${deck.event} ${deck.tags.join(' ')}`.toLowerCase()
    return haystack.includes(query.toLowerCase())
  })

  const startPresentation = (deck: DeckMeta) => {
    const sessionId = generateSessionId()
    const url = `/present/${deck.id}?session=${sessionId}`
    const opened = openPresentationWindow(url, `present-${deck.id}`)
    if (!opened) {
      window.alert('Allow pop-ups for this site to open presentation mode in a new window.')
      return
    }
    opened.focus()
    const next: ActivePresentation = { sessionId, deckId: deck.id, deckTitle: deck.title }
    setLocalActive(next)
    setServerActive(next)
    void registerPresentationStart(sessionId, deck.id, deck.title)
  }

  const remoteUrl =
    active && lanBase ? `${lanBase}/remote/${active.sessionId}?deck=${active.deckId}` : null

  return (
    <div className="hub-hero-bg min-h-screen text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <header className="mb-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[var(--deck-accent-soft)] px-4 py-1.5 text-sm font-semibold text-[var(--deck-accent)]">
            <Presentation className="h-4 w-4" />
            Conference Slide Server
          </div>
          <h1 className="text-5xl font-bold tracking-tight">Deck Library</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Pick a talk, open presenter + audience views, and control slides from your phone.
          </p>
        </header>

        {active && !isMobileDevice() && (
          <div className="mb-8 rounded-xl border border-[var(--deck-accent)]/30 bg-[var(--deck-accent-soft)] px-5 py-4">
            <p className="text-sm font-medium text-foreground">
              Presentation live: {deckTitle ?? active.deckId}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Scan the QR code to control from your phone, or{' '}
              <Link
                to={`/remote/${active.sessionId}?deck=${active.deckId}`}
                className="font-medium text-[var(--deck-accent)] underline-offset-2 hover:underline"
              >
                open remote
              </Link>
              .
            </p>
          </div>
        )}

        <Input
          placeholder="Search by title, event, or tag…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="mb-10 max-w-lg"
        />

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((deck) => (
            <Card key={deck.id} className="flex flex-col overflow-hidden">
              <div className="h-1.5 bg-[var(--deck-accent)]" />
              <CardHeader>
                <div className="mb-3 flex flex-wrap gap-2">
                  {deck.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <CardTitle className="text-xl">{deck.title}</CardTitle>
                <CardDescription className="text-base">
                  {deck.event} · {deck.date}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                {deck.subtitle && <p className="text-muted-foreground">{deck.subtitle}</p>}
                <p className="mt-3 text-sm font-medium text-[var(--deck-accent)]">
                  {deck.slideCount ?? 0} slides · {deck.duration_minutes} min
                </p>
              </CardContent>
              <CardFooter className="gap-3 pb-6">
                <Button onClick={() => startPresentation(deck)}>Present</Button>
                <Button variant="outline" asChild>
                  <Link to={`/present/${deck.id}?preview=1`}>Preview</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-muted-foreground">No decks match your search.</p>
        )}
      </div>

      <RemoteQrPanel lanBase={lanBase} remoteUrl={remoteUrl} deckTitle={deckTitle} />
    </div>
  )
}
