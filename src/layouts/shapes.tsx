import type { CSSProperties, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ShapeVariant = 'gradient' | 'gradientStrong' | 'dark' | 'ghost'

const BG: Record<ShapeVariant, string> = {
  gradient: 'var(--grad-blue)',
  gradientStrong: 'var(--grad-blue-strong)',
  dark: 'var(--grad-dark)',
  ghost: 'var(--grad-ghost)',
}

function fgClass(variant: ShapeVariant) {
  return variant === 'ghost' ? 'text-foreground' : 'text-white'
}

const HEX_CLIP = 'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)'

const CHECKER: CSSProperties = {
  backgroundColor: '#eef2f7',
  backgroundImage:
    'linear-gradient(45deg, #d8dfe8 25%, transparent 25%), linear-gradient(-45deg, #d8dfe8 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d8dfe8 75%), linear-gradient(-45deg, transparent 75%, #d8dfe8 75%)',
  backgroundSize: '22px 22px',
  backgroundPosition: '0 0, 0 11px, 11px -11px, -11px 0',
}

interface ShapeProps {
  variant?: ShapeVariant
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

/** Pointy-top hexagon (clip-path). */
export function Hexagon({ variant = 'gradient', className, style, children }: ShapeProps) {
  return (
    <div
      className={cn('relative grid place-items-center', fgClass(variant), className)}
      style={{ clipPath: HEX_CLIP, background: BG[variant], ...style }}
    >
      {children}
    </div>
  )
}

interface ParallelogramProps extends ShapeProps {
  /** Skew in degrees (negative leans right). */
  lean?: number
}

/** Leaning rounded card; content is counter-skewed so it stays upright. */
export function Parallelogram({
  variant = 'gradient',
  className,
  style,
  children,
  lean = -10,
}: ParallelogramProps) {
  return (
    <div
      className={cn('overflow-hidden rounded-2xl', className)}
      style={{ transform: `skewX(${lean}deg)`, background: BG[variant], ...style }}
    >
      <div
        className={cn('flex h-full w-full', fgClass(variant))}
        style={{ transform: `skewX(${-lean}deg)` }}
      >
        {children}
      </div>
    </div>
  )
}

interface GradientBadgeProps {
  icon: LucideIcon
  shape?: 'circle' | 'parallelogram'
  variant?: ShapeVariant
  size?: number
  className?: string
}

/** Circular or parallelogram gradient icon chip. */
export function GradientBadge({
  icon: Icon,
  shape = 'circle',
  variant = 'gradient',
  size = 48,
  className,
}: GradientBadgeProps) {
  const iconSize = Math.round(size * 0.5)
  if (shape === 'parallelogram') {
    return (
      <Parallelogram
        variant={variant}
        className={cn('rounded-xl', className)}
        style={{ width: size * 1.25, height: size }}
      >
        <span className="grid h-full w-full place-items-center">
          <Icon style={{ width: iconSize, height: iconSize }} />
        </span>
      </Parallelogram>
    )
  }
  return (
    <div
      className={cn('grid shrink-0 place-items-center rounded-full text-white', className)}
      style={{ width: size, height: size, background: BG[variant] }}
    >
      <Icon style={{ width: iconSize, height: iconSize }} />
    </div>
  )
}

interface TwoToneHeadingProps {
  first: string
  second: string
  inline?: boolean
  className?: string
}

/** Bold dark first word + blue second word — the template's signature heading. */
export function TwoToneHeading({ first, second, inline = false, className }: TwoToneHeadingProps) {
  return (
    <h2 className={cn('font-extrabold leading-[1.05] tracking-tight', className)}>
      <span className={inline ? 'text-foreground' : 'block text-foreground'}>{first}</span>
      {inline ? ' ' : null}
      <span className={inline ? '' : 'block'} style={{ color: 'var(--brand-blue)' }}>
        {second}
      </span>
    </h2>
  )
}

/** Small angled accent bar. */
export function Slash({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      className={cn('rounded', className)}
      style={{ transform: 'skewX(-18deg)', background: 'var(--grad-blue)', ...style }}
    />
  )
}

interface ImagePlaceholderProps {
  src?: string
  alt?: string
  shape?: 'rect' | 'parallelogram'
  className?: string
  style?: CSSProperties
}

/** Checkerboard image slot (drop in a `src` to replace). */
export function ImagePlaceholder({
  src,
  alt = '',
  shape = 'rect',
  className,
  style,
}: ImagePlaceholderProps) {
  const inner = src ? (
    <img src={src} alt={alt} className="h-full w-full object-cover" />
  ) : (
    <div className="h-full w-full" style={CHECKER} />
  )
  if (shape === 'parallelogram') {
    return (
      <div
        className={cn('overflow-hidden rounded-2xl', className)}
        style={{ transform: 'skewX(-10deg)', ...style }}
      >
        <div className="h-full w-full scale-125" style={{ transform: 'skewX(10deg)' }}>
          {inner}
        </div>
      </div>
    )
  }
  return (
    <div className={cn('overflow-hidden', className)} style={style}>
      {inner}
    </div>
  )
}
