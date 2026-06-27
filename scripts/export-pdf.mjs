// Export a deck to a single PDF (one page per slide).
//
// Usage:  node scripts/export-pdf.mjs <deckId>
// Requires the dev server running (npm run dev) and Playwright's Chromium
// (npx playwright install chromium). Override the server with DECK_URL=...
import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import { parse } from 'yaml'

const deckId = process.argv[2]
if (!deckId) {
  console.error('Usage: node scripts/export-pdf.mjs <deckId>')
  process.exit(1)
}

const base = process.env.DECK_URL ?? 'http://localhost:5173'
const W = 1280
const H = 720

const meta = parse(readFileSync(path.resolve(`decks/${deckId}/deck.yaml`), 'utf8'))
const count = meta.slide_count ?? 0
if (!count) {
  console.error(`No slide_count in decks/${deckId}/deck.yaml — set it and retry.`)
  process.exit(1)
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })

const shots = []
for (let n = 1; n <= count; n++) {
  await page.goto(`${base}/present/${deckId}?preview=1&slide=${n}`, { waitUntil: 'load' })
  await page.waitForTimeout(500) // let fonts + animations settle
  const buf = await page.screenshot({ type: 'png' })
  shots.push(buf.toString('base64'))
  process.stdout.write(`\rCaptured ${n}/${count}`)
}
process.stdout.write('\n')

const pages = shots
  .map((b64) => `<div class="page"><img src="data:image/png;base64,${b64}"/></div>`)
  .join('')
const html = `<!doctype html><html><head><style>
  @page { size: ${W}px ${H}px; margin: 0; }
  html, body { margin: 0; padding: 0; }
  .page { width: ${W}px; height: ${H}px; page-break-after: always; }
  .page:last-child { page-break-after: auto; }
  img { width: ${W}px; height: ${H}px; display: block; }
</style></head><body>${pages}</body></html>`

await page.setContent(html, { waitUntil: 'load' })
mkdirSync('dist', { recursive: true })
const out = path.resolve(`dist/${deckId}.pdf`)
await page.pdf({ path: out, width: `${W}px`, height: `${H}px`, printBackground: true })
await browser.close()
console.log(`Wrote ${out} (${count} slides)`)
