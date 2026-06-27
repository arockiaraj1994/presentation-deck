import { parse } from 'yaml'
import type { DeckMeta, SlideDefinition } from '@/types'

const deckModules = import.meta.glob('../../decks/*/deck.yaml', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

// Lazy — only load slide content when presenting, not on hub startup
const slideLoaders = import.meta.glob('../../decks/*/slides.tsx') as Record<
  string,
  () => Promise<{ slides: SlideDefinition[]; default?: SlideDefinition[] }>
>

export function getAllDecks(): DeckMeta[] {
  return Object.entries(deckModules)
    .map(([path, raw]) => {
      const meta = parse(raw) as Omit<DeckMeta, 'path' | 'slideCount'> & { slide_count?: number }
      const deckPath = path.replace('../../decks/', '').replace('/deck.yaml', '')
      return {
        ...meta,
        path: deckPath,
        slideCount: meta.slide_count ?? 0,
      } satisfies DeckMeta
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function getDeck(id: string): DeckMeta | undefined {
  return getAllDecks().find((d) => d.id === id)
}

export async function loadDeckSlides(id: string): Promise<SlideDefinition[]> {
  const key = `../../decks/${id}/slides.tsx`
  const loader = slideLoaders[key]
  if (!loader) return []
  const mod = await loader()
  return mod.slides ?? mod.default ?? []
}
