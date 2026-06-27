import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { highlightPython } from '@/lib/pythonHighlight'
import { useFragmentIndex } from '@/engine/FragmentContext'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { SlideHeader } from './SlideHeader'
import { SLIDE_PAD_X, SLIDE_PAD_Y } from './slide-tokens'

interface SlideShellProps {
  children: ReactNode
  className?: string
}

export function SlideShell({ children, className }: SlideShellProps) {
  return (
    <div
      className={cn(
        'slide-canvas flex h-full w-full flex-col justify-center overflow-hidden text-foreground',
        SLIDE_PAD_X,
        SLIDE_PAD_Y,
        className,
      )}
    >
      {children}
    </div>
  )
}

interface TitleSlideProps {
  title: string
  subtitle?: string
  meta?: string
}

export function TitleSlide({ title, subtitle, meta }: TitleSlideProps) {
  return (
    <SlideShell className="items-start justify-center">
      {meta && (
        <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-[var(--deck-accent-soft)] px-4 py-1.5 text-sm font-semibold text-[var(--deck-accent)]">
          <span className="h-2 w-2 rounded-full bg-[var(--deck-accent)]" />
          {meta}
        </span>
      )}
      <h1 className="max-w-5xl text-6xl font-bold leading-[1.05] tracking-tight md:text-7xl">{title}</h1>
      {subtitle && <p className="mt-6 max-w-4xl text-3xl text-muted-foreground">{subtitle}</p>}
      <div className="mt-10 h-1.5 w-28 rounded-full bg-[var(--deck-accent)]" />
    </SlideShell>
  )
}

interface SectionBreakProps {
  title: string
  subtitle?: string
}

export function SectionBreak({ title, subtitle }: SectionBreakProps) {
  return (
    <SlideShell className="items-center justify-center text-center">
      <div className="h-1.5 w-28 rounded-full bg-[var(--deck-accent)] shadow-sm" />
      <h2 className="mt-8 text-5xl font-bold tracking-tight md:text-6xl">{title}</h2>
      {subtitle && (
        <p className="mt-5 rounded-full bg-[var(--deck-accent-soft)] px-5 py-2 font-mono text-xl text-[var(--deck-accent)]">
          {subtitle}
        </p>
      )}
    </SlideShell>
  )
}

interface TwoColumnProps {
  left: ReactNode
  right: ReactNode
  title?: string
}

export function TwoColumn({ left, right, title }: TwoColumnProps) {
  return (
    <SlideShell>
      {title && <SlideHeader title={title} />}
      <div className="grid flex-1 grid-cols-1 gap-8 md:grid-cols-2">
        <div className="rounded-3xl border border-border/60 bg-card p-8 text-2xl leading-relaxed shadow-[var(--shadow-card)]">
          {left}
        </div>
        <div className="rounded-3xl border border-border/60 bg-card p-8 text-2xl leading-relaxed shadow-[var(--shadow-card)]">
          {right}
        </div>
      </div>
    </SlideShell>
  )
}

interface BulletSlideProps {
  title: string
  items: string[]
  /** Reveal items one step at a time. Set the slide's `fragments` to items.length - 1. */
  reveal?: boolean
}

export function BulletSlide({ title, items, reveal = false }: BulletSlideProps) {
  const fragmentIndex = useFragmentIndex()
  const reduced = useReducedMotion()
  return (
    <SlideShell>
      <SlideHeader title={title} />
      <ul className="space-y-4 text-2xl leading-relaxed">
        {items.map((item, i) => {
          const visible = !reveal || fragmentIndex >= i
          return (
            <li
              key={item}
              style={
                reveal
                  ? {
                      opacity: visible ? 1 : 0,
                      transform: visible || reduced ? 'none' : 'translateY(10px)',
                      transition: reduced ? 'none' : 'opacity 250ms ease, transform 250ms ease',
                    }
                  : undefined
              }
              className="flex items-center gap-5 rounded-2xl border border-border/60 bg-card px-6 py-4 shadow-[var(--shadow-card)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--deck-accent-soft)] text-lg font-bold text-[var(--deck-accent)]">
                {i + 1}
              </span>
              <span>{item}</span>
            </li>
          )
        })}
      </ul>
    </SlideShell>
  )
}

interface HeroSlideProps {
  statement: ReactNode
  detail?: string
}

export function HeroSlide({ statement, detail }: HeroSlideProps) {
  return (
    <SlideShell className="items-center justify-center text-center">
      <p className="max-w-5xl text-4xl font-semibold leading-tight tracking-tight md:text-5xl">{statement}</p>
      <div className="mt-8 h-1.5 w-24 rounded-full bg-[var(--deck-accent)]" />
      {detail && <p className="mt-8 max-w-4xl text-2xl text-muted-foreground">{detail}</p>}
    </SlideShell>
  )
}

interface CodeSlideProps {
  title?: string
  code: string
  language?: string
}

export function CodeSlide({ title, code, language = 'bash' }: CodeSlideProps) {
  const isPython = language === 'python'

  return (
    <SlideShell className="items-start justify-start">
      {title && <SlideHeader title={title} />}
      <pre
        className={cn(
          'w-full shrink-0 overflow-hidden rounded-2xl border p-5 font-mono text-[15px] leading-[1.45] shadow-[var(--shadow-card)]',
          isPython
            ? 'border-slate-700 bg-slate-950 text-slate-100'
            : 'border-border bg-muted/50 text-foreground ring-1 ring-[var(--deck-accent)]/20',
        )}
      >
        <code data-language={language}>
          {isPython ? highlightPython(code) : <span className="whitespace-pre">{code}</span>}
        </code>
      </pre>
    </SlideShell>
  )
}

interface ScreenshotSlideProps {
  title?: string
  src: string
  caption?: string
}

export function ScreenshotSlide({ title, src, caption }: ScreenshotSlideProps) {
  return (
    <SlideShell>
      {title && <SlideHeader title={title} />}
      <div className="flex flex-1 items-center justify-center">
        <img
          src={src}
          alt={caption ?? title ?? 'Screenshot'}
          className="max-h-[70vh] max-w-full rounded-2xl border border-border/60 object-contain shadow-[var(--shadow-elevated)]"
        />
      </div>
      {caption && <p className="mt-4 text-center text-lg text-muted-foreground">{caption}</p>}
    </SlideShell>
  )
}

interface CardGridSlideProps {
  title?: string
  cards: Array<{ heading: string; body: string }>
}

export function CardGridSlide({ title, cards }: CardGridSlideProps) {
  return (
    <SlideShell>
      {title && <SlideHeader title={title} />}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {cards.map((card) => (
          <div
            key={card.heading}
            className="rounded-2xl border border-border/60 bg-card p-8 shadow-[var(--shadow-card)]"
          >
            <h3 className="text-2xl font-bold text-[var(--deck-accent)]">{card.heading}</h3>
            <p className="mt-3 text-xl leading-relaxed text-muted-foreground">{card.body}</p>
          </div>
        ))}
      </div>
    </SlideShell>
  )
}

interface TableSlideProps {
  title?: string
  headers: string[]
  rows: string[][]
}

export function TableSlide({ title, headers, rows }: TableSlideProps) {
  return (
    <SlideShell>
      {title && <SlideHeader title={title} />}
      <div className="overflow-hidden rounded-2xl border border-border/60 shadow-[var(--shadow-card)]">
        <table className="w-full text-left text-lg">
          <thead className="bg-[var(--deck-accent-soft)]">
            <tr>
              {headers.map((h) => (
                <th key={h} className="px-5 py-4 font-bold text-[var(--deck-accent)]">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-t border-border">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SlideShell>
  )
}

interface ContentSlideProps {
  children: ReactNode
}

export function ContentSlide({ children }: ContentSlideProps) {
  return <SlideShell>{children}</SlideShell>
}
