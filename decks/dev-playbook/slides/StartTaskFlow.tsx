import { motion } from 'framer-motion'
import { ArrowRight, ListChecks, MessageSquare, Sparkles } from 'lucide-react'
import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'

const nextCalls = [
  'get_skill(project="nexre", skill="add-screen")',
  'get_pattern(project="nexre", pattern="compose-screen")',
  'get_pattern(project="nexre", pattern="viewmodel")',
  'get_language_rules(project="nexre", language="kotlin")',
]

export function StartTaskFlow() {
  return (
    <SlideShell className="justify-start gap-10">
      <SlideHeader
        title="One call → orientation + the call chain"
        subtitle={
          <>
            No guessing. <span className="font-mono">start_task</span> returns what to do and what to
            fetch next.
          </>
        }
      />

      <div className="grid grid-cols-[1fr_auto_1.4fr] items-stretch gap-6">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-6 shadow-[var(--shadow-card)]"
        >
          <MessageSquare className="h-8 w-8 text-[var(--deck-accent)]" />
          <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            One call
          </p>
          <code className="rounded-lg bg-muted px-3 py-2 font-mono text-base leading-relaxed text-foreground">
            start_task(
            <br />
            &nbsp;&nbsp;project=&quot;nexre&quot;,
            <br />
            &nbsp;&nbsp;task=&quot;add a screen for
            <br />
            &nbsp;&nbsp;viewing links&quot;)
          </code>
        </motion.div>

        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="flex items-center text-[var(--deck-accent)]"
        >
          <ArrowRight className="h-8 w-8" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col gap-4 rounded-2xl border-2 border-[var(--deck-accent)] bg-card p-6 shadow-[var(--shadow-elevated)]"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="h-7 w-7 text-[var(--deck-accent)]" />
            <p className="text-xl font-bold">Bootstrap bundle</p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-[var(--deck-accent)]/20 px-3 py-1">Guardrails</span>
            <span className="rounded-full bg-[var(--deck-accent)]/20 px-3 py-1">Definition of Done</span>
            <span className="rounded-full bg-[var(--deck-accent)]/20 px-3 py-1">Matched workflow</span>
          </div>
          <div className="rounded-xl border border-border/60 bg-muted p-4">
            <p className="mb-3 flex items-center gap-2 font-mono text-sm font-semibold text-[var(--deck-accent)]">
              <ListChecks className="h-4 w-4" /> ## Next Calls
            </p>
            <ul className="space-y-2">
              {nextCalls.map((call) => (
                <li key={call} className="font-mono text-sm leading-snug text-foreground">
                  {call}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </SlideShell>
  )
}
