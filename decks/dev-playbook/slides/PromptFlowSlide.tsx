import { ArrowDown, MessageSquare, Route, Sparkles, Wrench } from 'lucide-react'
import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'

const steps = [
  {
    icon: MessageSquare,
    label: 'You ask',
    body: (
      <p className="text-lg leading-relaxed text-foreground">
        &ldquo;Add a screen for viewing links in <span className="font-mono text-[var(--deck-accent)]">nexre</span>.&rdquo;
      </p>
    ),
  },
  {
    icon: Wrench,
    label: 'First tool call',
    body: (
      <code className="block font-mono text-sm leading-relaxed text-foreground">
        start_task(project=&quot;nexre&quot;, task=&quot;add a screen for viewing links&quot;)
      </code>
    ),
  },
  {
    icon: Route,
    label: 'Follow Next Calls',
    body: (
      <ul className="space-y-1.5 font-mono text-sm leading-snug text-foreground">
        <li>get_skill(project=&quot;nexre&quot;, skill=&quot;add-screen&quot;)</li>
        <li>get_pattern(project=&quot;nexre&quot;, pattern=&quot;compose-screen&quot;)</li>
        <li>get_language_rules(project=&quot;nexre&quot;, language=&quot;kotlin&quot;)</li>
      </ul>
    ),
  },
  {
    icon: Sparkles,
    label: 'Model codes',
    body: (
      <p className="text-lg leading-relaxed text-foreground">
        With workflow, patterns, and language rules loaded. No guessing which doc to open.
      </p>
    ),
  },
]

export function PromptFlowSlide() {
  return (
    <SlideShell className="justify-start">
      <SlideHeader
        title="From prompt to the right context"
        subtitle="One user message. The server routes each tool call until the model has what it needs."
      />

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-2 overflow-hidden">
        {steps.map((step, index) => {
          const Icon = step.icon
          return (
            <div key={step.label}>
              <div className="flex items-stretch gap-5 rounded-2xl border border-border/60 bg-card px-4 py-3 shadow-[var(--shadow-card)]">
                <div className="flex w-36 shrink-0 items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--deck-accent-soft)]">
                    <Icon className="h-5 w-5 text-[var(--deck-accent)]" />
                  </div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-[var(--deck-accent)]">
                    {step.label}
                  </p>
                </div>
                <div className="flex min-w-0 flex-1 items-center border-l border-border/50 pl-5">
                  {step.body}
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className="flex justify-center py-1 text-[var(--deck-accent)]">
                  <ArrowDown className="h-5 w-5" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </SlideShell>
  )
}
