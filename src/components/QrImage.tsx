import { cn } from '@/lib/utils'

interface QrImageProps {
  src: string
  label?: string
  size?: number
  className?: string
}

export function QrImage({ src, label, size = 168, className }: QrImageProps) {
  const cardSize = size + 32

  return (
    <figure className={cn('flex flex-col items-center gap-3 text-center', className)}>
      <div
        className="box-border flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/60 bg-white p-4 shadow-[var(--shadow-card)]"
        style={{ width: cardSize, height: cardSize }}
      >
        <img
          src={src}
          alt={label ? `${label} QR code` : 'QR code'}
          width={size}
          height={size}
          className="block rounded-lg"
        />
      </div>
      {label ? (
        <figcaption className="min-h-7 text-xl font-semibold text-foreground">{label}</figcaption>
      ) : (
        <figcaption className="min-h-7" aria-hidden />
      )}
    </figure>
  )
}
