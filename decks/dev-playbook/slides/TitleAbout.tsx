import { SlideShell } from '@/layouts/SlideLayouts'

interface AboutInfo {
  name: string
  role: string
  company: string
  initials?: string
}

interface TitleAboutProps {
  title: string
  subtitle?: string
  meta?: string
  about?: AboutInfo
}

const defaultAbout: AboutInfo = {
  name: 'Arockiaraj',
  role: 'Development Manager',
  company: 'Batonsystems',
  initials: 'AR',
}

export function TitleAbout({ title, subtitle, meta, about = defaultAbout }: TitleAboutProps) {
  const initials =
    about.initials ??
    about.name
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

  return (
    <SlideShell className="justify-between">
      <div className="max-w-5xl">
        {meta && (
          <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-[var(--deck-accent-soft)] px-4 py-1.5 text-sm font-semibold text-[var(--deck-accent)]">
            <span className="h-2 w-2 rounded-full bg-[var(--deck-accent)]" />
            {meta}
          </span>
        )}
        <h1 className="text-6xl font-bold leading-[1.05] tracking-tight md:text-7xl">{title}</h1>
        {subtitle && <p className="mt-6 max-w-4xl text-3xl text-muted-foreground">{subtitle}</p>}
        <div className="mt-10 h-1.5 w-28 rounded-full bg-[var(--deck-accent)]" />
      </div>

      <div className="flex w-full max-w-4xl items-center gap-6 rounded-3xl border border-border/60 bg-card px-8 py-7 shadow-[var(--shadow-card)]">
        <div
          className="grid h-[4.5rem] w-[4.5rem] shrink-0 place-items-center rounded-2xl text-2xl font-bold text-white shadow-md"
          style={{ background: 'var(--grad-blue-strong)' }}
          aria-hidden
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--deck-accent)]">
            About me
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">{about.name}</p>
          <p className="mt-1 text-xl text-muted-foreground">
            {about.role}
            <span className="mx-2 text-border">·</span>
            {about.company}
          </p>
        </div>
      </div>
    </SlideShell>
  )
}
