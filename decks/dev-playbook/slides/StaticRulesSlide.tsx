import { FileText } from 'lucide-react'
import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'

const ruleFiles = [
  {
    name: 'AGENTS.md',
    text: 'All rules dump.',
  },
  {
    name: 'DESIGN.md',
    text: 'A huge project will have more designs.',
  },
  {
    name: 'RULES.md',
    text: 'You are working Python. Your team member is working TypeScript/JavaScript.',
  },
]

export function StaticRulesSlide() {
  return (
    <SlideShell className="justify-start">
      <SlideHeader
        title="Other ways to fix it"
        subtitle="Dump everything into markdown. Hope the model reads the right file."
      />

      <div className="grid min-h-0 flex-1 grid-cols-3 gap-6">
        {ruleFiles.map((file) => (
          <div
            key={file.name}
            className="flex flex-col rounded-3xl border border-border/60 bg-card p-6 shadow-[var(--shadow-card)]"
          >
            <div className="mb-5 flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--deck-accent-soft)]">
                <FileText className="h-6 w-6 text-[var(--deck-accent)]" />
              </div>
              <span className="font-mono text-xl font-bold text-[var(--deck-accent)]">{file.name}</span>
            </div>
            <p className="text-xl leading-relaxed text-foreground">{file.text}</p>
          </div>
        ))}
      </div>

      <p className="mt-8 text-lg text-muted-foreground">
        Front-loaded. Static. Still misses the task at hand.
      </p>
    </SlideShell>
  )
}
