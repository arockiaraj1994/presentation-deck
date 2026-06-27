import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { SLIDE_HEADER_MB, SLIDE_SUBTITLE_MT } from './slide-tokens'

interface SlideHeaderProps {
  title: string
  subtitle?: ReactNode
  align?: 'left' | 'center'
  className?: string
}

export function SlideHeader({ title, subtitle, align = 'left', className }: SlideHeaderProps) {
  const centered = align === 'center'

  return (
    <header className={cn('shrink-0', SLIDE_HEADER_MB, centered && 'text-center', className)}>
      <h2 className="text-4xl font-bold tracking-tight">{title}</h2>
      <div
        className={cn(
          'mt-4 h-1 w-20 rounded-full bg-[var(--deck-accent)]',
          centered && 'mx-auto',
        )}
      />
      {subtitle && (
        <p className={cn('max-w-4xl text-xl text-muted-foreground', SLIDE_SUBTITLE_MT, centered && 'mx-auto')}>
          {subtitle}
        </p>
      )}
    </header>
  )
}
