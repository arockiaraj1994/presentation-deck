import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'
import { LinkedInQr } from '@/components/LinkedInQr'
import { QrImage } from '@/components/QrImage'

const githubQrSrc = new URL('../assets/github-qr.png', import.meta.url).href
const QR_SIZE = 320
const CARD_SIZE = QR_SIZE + 32

export function ResourcesSlide() {
  return (
    <SlideShell className="justify-between">
      <SlideHeader title="Thank you" align="center" className="mb-0" />

      <div className="flex flex-1 items-center justify-center">
        <div className="grid w-full max-w-6xl grid-cols-1 items-end gap-10 md:grid-cols-3 md:gap-14">
          <QrImage src={githubQrSrc} label="GitHub" size={QR_SIZE} />

          <figure className="flex flex-col items-center gap-3 text-center">
            <div
              className="box-border flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-[var(--deck-accent-soft)] p-4 shadow-[var(--shadow-card)]"
              style={{ width: CARD_SIZE, height: CARD_SIZE }}
            >
              <p className="px-2 text-4xl font-bold leading-tight text-[var(--deck-accent)]">
                Any questions?
              </p>
            </div>
            <figcaption className="min-h-7" aria-hidden />
          </figure>

          <LinkedInQr size={QR_SIZE} label="LinkedIn" />
        </div>
      </div>
    </SlideShell>
  )
}
