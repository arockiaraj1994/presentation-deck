import os from 'node:os'
import type { ViteDevServer } from 'vite'
import { WebSocketServer, WebSocket } from 'ws'
import type { ClientRole, SyncState } from '../src/types/index.js'

/** First non-internal IPv4 address of this machine, for LAN-reachable URLs. */
function getLanIp(): string | null {
  for (const ifaces of Object.values(os.networkInterfaces())) {
    for (const iface of ifaces ?? []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address
      }
    }
  }
  return null
}

const sessions = new Map<string, SyncState>()
const sessionSockets = new Map<string, Set<WebSocket>>()

interface ActivePresentation {
  sessionId: string
  deckId: string
  deckTitle?: string
}

let activePresentation: ActivePresentation | null = null

function setActivePresentation(next: ActivePresentation | null) {
  activePresentation = next
}

function audienceCount(sessionId: string): number {
  const state = sessions.get(sessionId)
  if (!state) return 0
  return state.clients.filter((c) => c.role === 'audience').length
}

function clearActiveIfSessionEnded(sessionId: string) {
  if (activePresentation?.sessionId !== sessionId) return
  if (audienceCount(sessionId) === 0) setActivePresentation(null)
}

function getOrCreateSession(sessionId: string, deckId: string): SyncState {
  let state = sessions.get(sessionId)
  if (!state) {
    state = {
      sessionId,
      deckId,
      slideIndex: 0,
      fragmentIndex: 0,
      clients: [],
    }
    sessions.set(sessionId, state)
    sessionSockets.set(sessionId, new Set())
  }
  return state
}

function broadcast(sessionId: string, data: unknown, exclude?: WebSocket) {
  const sockets = sessionSockets.get(sessionId)
  if (!sockets) return
  const payload = JSON.stringify(data)
  for (const ws of sockets) {
    if (ws !== exclude && ws.readyState === WebSocket.OPEN) {
      ws.send(payload)
    }
  }
}

export function setupSyncServer(server: ViteDevServer) {
  const lanIp = getLanIp()
  const port = server.config.server.port ?? 5173
  if (lanIp) {
    console.log(`\n  Phone remote: http://${lanIp}:${port}/\n`)
  } else {
    console.log('\n  Phone remote: LAN IP unavailable — use same Wi‑Fi and check /lan-ip\n')
  }

  // Expose the host's LAN IP and active presentation for phone discovery.
  server.middlewares.use((req, res, next) => {
    const path = req.url?.split('?')[0]

    if (path === '/lan-ip') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ ip: getLanIp() }))
      return
    }

    if (path === '/active-session') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(activePresentation ?? {}))
      return
    }

    if (path === '/presentation/start' && req.method === 'POST') {
      let body = ''
      req.on('data', (chunk) => {
        body += chunk.toString()
      })
      req.on('end', () => {
        try {
          const parsed = JSON.parse(body) as {
            sessionId?: string
            deckId?: string
            deckTitle?: string
          }
          if (!parsed.sessionId || !parsed.deckId) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'sessionId and deckId required' }))
            return
          }
          setActivePresentation({
            sessionId: parsed.sessionId,
            deckId: parsed.deckId,
            deckTitle: parsed.deckTitle,
          })
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true }))
        } catch {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'invalid JSON' }))
        }
      })
      return
    }

    next()
  })

  const wss = new WebSocketServer({ noServer: true })

  server.httpServer?.on('upgrade', (req, socket, head) => {
    // Only handle our presentation sync socket — never touch Vite's HMR WebSocket
    if (!req.url?.startsWith('/ws')) return

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req)
    })
  })

  wss.on('connection', (ws) => {
    let sessionId = ''
    let clientId = ''

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as {
          type: string
          sessionId?: string
          deckId?: string
          role?: ClientRole
          clientId?: string
          slideIndex?: number
          fragmentIndex?: number
        }

        if (msg.type === 'join' && msg.sessionId && msg.deckId && msg.role && msg.clientId) {
          sessionId = msg.sessionId
          clientId = msg.clientId
          const state = getOrCreateSession(sessionId, msg.deckId)
          state.clients = state.clients.filter((c) => c.id !== clientId)
          state.clients.push({ id: clientId, role: msg.role })
          sessionSockets.get(sessionId)?.add(ws)
          if (msg.role === 'audience') {
            setActivePresentation({
              sessionId,
              deckId: msg.deckId,
              deckTitle: activePresentation?.deckTitle,
            })
          }
          ws.send(JSON.stringify({ type: 'state', state }))
          broadcast(sessionId, { type: 'state', state }, ws)
          return
        }

        if (msg.type === 'navigate' && msg.sessionId && typeof msg.slideIndex === 'number') {
          const state = sessions.get(msg.sessionId)
          if (!state) return
          state.slideIndex = msg.slideIndex
          state.fragmentIndex = msg.fragmentIndex ?? 0
          broadcast(msg.sessionId, { type: 'state', state })
          return
        }

        if (msg.type === 'ping') {
          ws.send(JSON.stringify({ type: 'pong' }))
        }
      } catch {
        // ignore malformed messages
      }
    })

    ws.on('close', () => {
      if (!sessionId) return
      const state = sessions.get(sessionId)
      if (state) {
        state.clients = state.clients.filter((c) => c.id !== clientId)
        broadcast(sessionId, { type: 'state', state })
        clearActiveIfSessionEnded(sessionId)
      }
      sessionSockets.get(sessionId)?.delete(ws)
    })
  })
}
