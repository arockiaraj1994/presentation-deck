import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { ClientRole, SyncState } from '@/types'
import { generateSessionId, getWsUrl } from '@/lib/utils'
import { clampPosition, stepBackward, stepForward } from '@/lib/navigation'

interface SyncContextValue {
  sessionId: string
  deckId: string
  role: ClientRole
  slideIndex: number
  fragmentIndex: number
  connectedClients: number
  goTo: (index: number, fragment?: number) => void
  next: () => void
  prev: () => void
  canControl: boolean
}

const SyncContext = createContext<SyncContextValue | null>(null)

interface SyncProviderProps {
  deckId: string
  role: ClientRole
  slideCount: number
  /** Per-slide fragment counts, used for step-through-aware navigation. */
  slideFragments?: number[]
  sessionId?: string
  children: ReactNode
}

export function SyncProvider({
  deckId,
  role,
  slideCount,
  slideFragments = [],
  sessionId: initialSessionId,
  children,
}: SyncProviderProps) {
  const sessionId = initialSessionId ?? generateSessionId()
  const clientId = useMemo(() => generateSessionId(), [])
  const [slideIndex, setSlideIndex] = useState(0)
  const [fragmentIndex, setFragmentIndex] = useState(0)
  const [connectedClients, setConnectedClients] = useState(0)
  const [canControl, setCanControl] = useState(
    role === 'presenter' || role === 'remote' || role === 'audience',
  )
  const wsRef = useRef<WebSocket | null>(null)
  const slideCountRef = useRef(slideCount)
  slideCountRef.current = slideCount
  const countsRef = useRef(slideFragments)
  countsRef.current = slideFragments.length ? slideFragments : Array(slideCount).fill(0)

  const sendNavigate = useCallback(
    (index: number, fragment: number) => {
      const clamped = clampPosition({ slideIndex: index, fragmentIndex: fragment }, countsRef.current)
      setSlideIndex(clamped.slideIndex)
      setFragmentIndex(clamped.fragmentIndex)
      wsRef.current?.send(
        JSON.stringify({
          type: 'navigate',
          sessionId,
          slideIndex: clamped.slideIndex,
          fragmentIndex: clamped.fragmentIndex,
          from: clientId,
        }),
      )
    },
    [sessionId, clientId],
  )

  const goTo = useCallback(
    (index: number, fragment = 0) => sendNavigate(index, fragment),
    [sendNavigate],
  )
  const next = useCallback(() => {
    const pos = stepForward({ slideIndex, fragmentIndex }, countsRef.current)
    sendNavigate(pos.slideIndex, pos.fragmentIndex)
  }, [sendNavigate, slideIndex, fragmentIndex])
  const prev = useCallback(() => {
    const pos = stepBackward({ slideIndex, fragmentIndex }, countsRef.current)
    sendNavigate(pos.slideIndex, pos.fragmentIndex)
  }, [sendNavigate, slideIndex, fragmentIndex])

  useEffect(() => {
    const ws = new WebSocket(getWsUrl())
    wsRef.current = ws

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          type: 'join',
          sessionId,
          deckId,
          role,
          clientId,
        }),
      )
    }

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data) as { type: string; state?: SyncState }
      if (msg.type === 'state' && msg.state) {
        setSlideIndex(msg.state.slideIndex)
        setFragmentIndex(msg.state.fragmentIndex ?? 0)
        setConnectedClients(msg.state.clients.length)
        const remoteCanControl =
          role === 'presenter' ||
          (role === 'remote' &&
            msg.state.clients.some((c) => c.role === 'remote' && c.id === clientId))
        setCanControl(
          role === 'presenter' || role === 'audience' || (role === 'remote' && remoteCanControl),
        )
      }
    }

    return () => ws.close()
  }, [sessionId, deckId, role, clientId])

  useEffect(() => {
    if (!canControl) return

    const onKey = (e: KeyboardEvent) => {
      const typing =
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement
      if (typing) return
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        next()
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prev()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [canControl, role, next, prev])

  const value: SyncContextValue = {
    sessionId,
    deckId,
    role,
    slideIndex,
    fragmentIndex,
    connectedClients,
    goTo,
    next,
    prev,
    canControl: canControl || role === 'presenter' || role === 'audience',
  }

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>
}

export function useSync() {
  const ctx = useContext(SyncContext)
  if (!ctx) throw new Error('useSync must be used within SyncProvider')
  return ctx
}

export function useSyncOptional() {
  return useContext(SyncContext)
}
