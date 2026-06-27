import { QRCodeSVG } from 'qrcode.react'

interface RemoteQrPanelProps {
  lanBase: string
  remoteUrl: string | null
  deckTitle: string | null
}

export function RemoteQrPanel({ lanBase, remoteUrl, deckTitle }: RemoteQrPanelProps) {
  const isPresenting = Boolean(remoteUrl)
  const qrValue = remoteUrl ?? (lanBase ? `${lanBase}/` : '')

  return (
    <div className="fixed bottom-6 right-6 z-50 w-64 rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-elevated)]">
      <p className="mb-3 text-sm font-semibold text-[var(--deck-accent)]">
        {isPresenting ? 'Phone remote' : 'Connect on phone'}
      </p>

      <div className="flex justify-center rounded-xl bg-white p-3">
        {qrValue ? (
          <QRCodeSVG value={qrValue} size={168} />
        ) : (
          <div className="flex h-[168px] w-[168px] items-center justify-center text-xs text-muted-foreground">
            Resolving LAN address…
          </div>
        )}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {isPresenting ? (
          <>
            Scan to control{' '}
            <span className="font-medium text-foreground">{deckTitle}</span> from your phone (same
            Wi‑Fi).
          </>
        ) : (
          <>Same Wi‑Fi — open deck library on your phone.</>
        )}
      </p>

      {qrValue && (
        <p className="mt-2 break-all font-mono text-[10px] text-muted-foreground">{qrValue}</p>
      )}
    </div>
  )
}
