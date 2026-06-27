import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function generateSessionId(): string {
  return Math.random().toString(36).slice(2, 10)
}

/** Open the deck in a dedicated presentation popup (not a same-tab navigation). */
export function openPresentationWindow(url: string, windowName: string): Window | null {
  const width = window.screen.availWidth
  const height = window.screen.availHeight
  const features = [
    'popup=yes',
    `width=${width}`,
    `height=${height}`,
    'left=0',
    'top=0',
    'menubar=no',
    'toolbar=no',
    'location=no',
    'status=no',
    'scrollbars=no',
  ].join(',')

  return window.open(url, windowName, features)
}

export function getWsUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}/ws`
}

export function getLanBaseUrl(): string {
  return window.location.origin
}

/**
 * Resolve a base URL reachable from other devices on the LAN. The browser can't
 * read the host's network IP, so we ask the dev server (`/lan-ip`) and fall back
 * to the current origin if it's unavailable.
 */
export async function getLanRemoteBase(): Promise<string> {
  try {
    const res = await fetch('/lan-ip')
    const data = (await res.json()) as { ip?: string }
    if (data.ip) {
      const port = window.location.port ? `:${window.location.port}` : ''
      return `${window.location.protocol}//${data.ip}${port}`
    }
  } catch {
    // dev server endpoint unavailable — fall back to origin
  }
  return window.location.origin
}

export interface ActivePresentation {
  sessionId: string
  deckId: string
  deckTitle?: string
}

export async function fetchActiveSession(): Promise<ActivePresentation | null> {
  try {
    const res = await fetch('/active-session')
    const data = (await res.json()) as Partial<ActivePresentation>
    if (data.sessionId && data.deckId) {
      return { sessionId: data.sessionId, deckId: data.deckId, deckTitle: data.deckTitle }
    }
  } catch {
    // dev server endpoint unavailable
  }
  return null
}

export async function registerPresentationStart(
  sessionId: string,
  deckId: string,
  deckTitle?: string,
): Promise<void> {
  try {
    await fetch('/presentation/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, deckId, deckTitle }),
    })
  } catch {
    // non-fatal — audience WS join will also register the session
  }
}

export function isMobileDevice(): boolean {
  return (
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    window.matchMedia('(pointer: coarse)').matches
  )
}
