# Presentation Deck

A local-first conference slide platform. Host all your talks from one dev server, present on a projector, rehearse with live reload, and control slides from your phone over Wi‑Fi.

Built with **Vite**, **React 19**, **TypeScript**, and **Tailwind CSS 4**.

## Features

- **Deck library** — auto-discovers talks from `decks/*/deck.yaml`
- **Projector view** — fullscreen audience display with slide transitions, fragments, and progress bar
- **Presenter notes** — speaker notes, timer, slide thumbnails (`/present/:deckId/notes`)
- **Phone remote** — scan a QR code on the Hub and use your phone as a clicker
- **Real-time sync** — WebSocket keeps projector, notes, and phone in sync (dev mode)
- **LAN-ready** — dev server binds to `0.0.0.0` so phones on the same Wi‑Fi can connect
- **Live reload** — edit slides during rehearsal; changes hot-reload instantly

## Quick start

```bash
git clone git@github.com:arockiaraj1994/presentation-deck.git
cd presentation-deck
npm install
npm run dev
```

Open **http://localhost:5173** on your laptop.

The terminal prints your LAN URL, for example:

```
Phone remote: http://192.168.1.42:5173/
```

## Conference day workflow

1. Run `npm run dev` on your laptop (connected to venue Wi‑Fi or a hotspot).
2. Open the **Hub** at `http://localhost:5173`.
3. Click **Present** on your talk — allow pop-ups so the projector window opens.
4. Drag the projector window to the external display and press **F** for fullscreen.
5. Open **presenter notes** on your laptop:  
   `/present/<deckId>/notes?session=<sessionId>` (use the same `session` from the projector URL).
6. Scan the **permanent QR code** on the Hub with your phone (same Wi‑Fi).
   - Before presenting: QR opens the deck library on your phone.
   - After **Present**: QR updates to the phone remote URL.
   - If your phone already has the Hub open, it auto-redirects to the remote within a few seconds.
7. Swipe left/right or tap **Prev** / **Next** on your phone to advance slides.
8. Edit slides during rehearsal — Vite hot-reloads all connected views.

## Phone remote

| Item | Detail |
|------|--------|
| URL | `/remote/<sessionId>?deck=<deckId>` |
| Controls | Prev / Next buttons, swipe gestures |
| Feedback | Haptic pulse on slide change |
| Layout | Fixed viewport — no scrolling on mobile |

The Hub polls the dev server for active presentations, so the QR code and phone redirect stay in sync even if you refresh the browser.

**Requirements:** laptop and phone on the same network; use the LAN IP shown in the QR (not `localhost`).

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Deck library hub + QR panel |
| `/present/:deckId?session=` | Audience / projector view |
| `/present/:deckId/notes?session=` | Presenter view (notes, timer, thumbnails) |
| `/remote/:sessionId?deck=` | Phone clicker |

## Keyboard shortcuts (projector & notes)

| Key | Action |
|-----|--------|
| `→` / `Space` | Next slide or fragment |
| `←` | Previous slide or fragment |
| `F` | Toggle fullscreen |
| `B` / `W` | Black / white screen |
| `Esc` | Slide overview |
| `1`–`9` + `Enter` | Jump to slide number |

## Project structure

```
presentation-deck/
├── decks/                    # One folder per talk
│   └── dev-playbook/
│       ├── deck.yaml           # Metadata, theme, timer, tags
│       ├── slides.tsx          # Slide registry
│       ├── slides/             # Custom React slide components
│       └── assets/             # Deck-local images and QR codes
├── src/
│   ├── app/                    # Hub, Present, Notes, Remote pages
│   ├── engine/                 # SlideRouter, SyncProvider, Stage
│   ├── layouts/                # Reusable slide templates
│   ├── components/             # QR panel, timer, UI primitives
│   └── hooks/                  # Swipe navigation for phone remote
├── server/
│   └── sync.ts                 # WebSocket sync + LAN IP + session API
└── public/
    ├── manifest.webmanifest    # PWA manifest for phone remote
    └── assets/fonts/           # Google Sans (optional)
```

## Adding a new deck

1. Create `decks/my-talk/deck.yaml`:

```yaml
id: my-talk
title: "My Talk Title"
subtitle: "Optional subtitle"
event: Conference Name
date: 2026-09-15
duration_minutes: 30
timer:
  enabled: true
  minutes: 30
theme:
  accent: "hsl(217 91% 60%)"
  mode: light
tags: [topic, tag]
```

2. Create `decks/my-talk/slides.tsx`:

```tsx
import type { SlideDefinition } from '@/types'
import { TitleSlide, BulletSlide } from '@/layouts/SlideLayouts'

export const slides: SlideDefinition[] = [
  {
    id: 'title',
    content: <TitleSlide title="My Talk" subtitle="Conference 2026" />,
  },
  {
    id: 'intro',
    notes: 'Speaker note — visible only in presenter view',
    content: <BulletSlide title="Agenda" items={['Point one', 'Point two']} reveal />,
    fragments: 2,
  },
]

export default slides
```

3. Add custom slides under `decks/my-talk/slides/` and static assets under `decks/my-talk/assets/`.
4. Restart the dev server — the deck appears in the Hub automatically.

## Layout components

| Component | Use for |
|-----------|---------|
| `TitleSlide` | Opening title |
| `SectionBreak` | Act / section dividers |
| `TwoColumn` | Side-by-side comparison |
| `BulletSlide` | Bullet lists (optional step-through reveals) |
| `HeroSlide` | Big statement + detail |
| `CodeSlide` | Terminal / code blocks |
| `ScreenshotSlide` | Full-slide screenshots |
| `TableSlide` | Data tables |
| `CardGridSlide` | 2-up card layout |
| `ContentSlide` | Custom JSX wrapper |

Business-style layouts (`BusinessSlides`) are also available for corporate templates.

## Architecture

```mermaid
flowchart LR
  Hub["Hub /"]
  Present["Present /projector"]
  Notes["Notes /presenter"]
  Remote["Remote /phone"]
  WS["WebSocket /ws"]

  Hub -->|"Present + sessionId"| Present
  Hub -->|"QR code"| Remote
  Present --> WS
  Notes --> WS
  Remote --> WS
```

- **Sync protocol:** clients join with `sessionId`, `deckId`, and `role` (`audience`, `presenter`, `remote`). Navigation events broadcast slide and fragment index to all clients.
- **Session API (dev only):** `GET /active-session`, `POST /presentation/start`, `GET /lan-ip`.
- **WebSocket sync** is wired into the Vite dev server only. Production `npm run preview` does not include sync — use `npm run dev` on your conference laptop.

## Google Sans fonts (optional)

Place `.woff2` files in `public/assets/fonts/`:

```
GoogleSans-Regular.woff2
GoogleSans-Medium.woff2
GoogleSans-Bold.woff2
GoogleSansMono-Regular.woff2
```

The app falls back to system UI fonts if these files are missing.

## Scripts

```bash
npm run dev        # Dev server + WebSocket sync (port 5173)
npm run build      # Typecheck + production build
npm run preview    # Preview static build (no phone sync)
npm run lint       # oxlint
npm run export:pdf # Export deck to PDF via Playwright
```

## Included deck: dev-playbook

Talk: **Consistent AI Coding Across Multiple Tools** (Chennaipy, June 2026).  
Covers MCP on-demand context, project setup, editor integration, and the dev-playbook server.  
18 slides in `decks/dev-playbook/`.

## Tech stack

- Vite 8, React 19, TypeScript 6
- React Router 7, Framer Motion
- Tailwind CSS 4, Radix UI, Lucide icons
- `ws` for WebSocket sync, `qrcode.react` for dynamic QR codes
- YAML deck metadata, TSX slide content

## License

MIT — see [LICENSE](LICENSE) if present, or use freely for personal and conference talks.
