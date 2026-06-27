import { FileCheck, Gauge, KeyRound, Search } from 'lucide-react'
import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'

const features = [
  {
    icon: KeyRound,
    title: 'Authentication',
    text: 'Token-gated MCP access so only your team hits the server.',
  },
  {
    icon: FileCheck,
    title: 'Markdown validation',
    text: 'Validate frontmatter, links, and structure before rules go live.',
  },
  {
    icon: Search,
    title: 'BM25 search',
    text: 'Search the playbook when the task does not exact-match a workflow.',
  },
  {
    icon: Gauge,
    title: 'Usage dashboard',
    text: 'Tool calls, latency, and zero-result searches show what to fix next.',
  },
]

export function PlaybookFeaturesSlide() {
  return (
    <SlideShell className="items-start justify-start">
      <SlideHeader
        title="The rest of the playbook server"
        subtitle="start_task is the headline. These keep the system safe, findable, and measurable."
      />

      <div className="grid w-full grid-cols-2 gap-5">
        {features.map((feature) => {
          const Icon = feature.icon
          return (
            <div
              key={feature.title}
              className="flex gap-4 rounded-2xl border border-border/60 bg-card p-5 shadow-[var(--shadow-card)]"
            >
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--deck-accent-soft)]">
                <Icon className="h-5 w-5 text-[var(--deck-accent)]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[var(--deck-accent)]">{feature.title}</h3>
                <p className="mt-1 text-base leading-relaxed text-muted-foreground">{feature.text}</p>
              </div>
            </div>
          )
        })}
      </div>
    </SlideShell>
  )
}
