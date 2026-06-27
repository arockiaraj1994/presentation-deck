import type { ReactNode } from 'react'

export interface DeckTheme {
  accent: string
  mode: 'dark' | 'light'
}

export interface DeckTimerConfig {
  /** Show countdown on the presentation screen. */
  enabled?: boolean
  /** Talk length in minutes. Defaults to `duration_minutes` when omitted. */
  minutes?: number
}

export interface DeckMeta {
  id: string
  title: string
  subtitle?: string
  event: string
  date: string
  duration_minutes: number
  timer?: DeckTimerConfig
  theme: DeckTheme
  tags: string[]
  slideCount?: number
  slide_count?: number
  path: string
}

export interface SlideDefinition {
  id: string
  content: ReactNode
  notes?: string
  /** Number of extra step-through reveals on this slide (0/undefined = none). */
  fragments?: number
}

export type ClientRole = 'audience' | 'presenter' | 'remote'

export interface SyncState {
  sessionId: string
  deckId: string
  slideIndex: number
  fragmentIndex: number
  clients: Array<{ id: string; role: ClientRole }>
}

export type SyncMessage =
  | { type: 'join'; sessionId: string; deckId: string; role: ClientRole; clientId: string }
  | { type: 'state'; state: SyncState }
  | { type: 'navigate'; sessionId: string; slideIndex: number; fragmentIndex?: number; from: string }
  | { type: 'ping' }

export const SLIDE_SEPARATOR = '\n---\n'
