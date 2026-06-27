import { motion } from 'framer-motion'
import { Code2, FileJson, Tag } from 'lucide-react'
import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'

const parts = [
  {
    icon: Tag,
    label: 'name',
    body: 'How the model refers to the tool.',
    sample: '"start_task"',
  },
  {
    icon: FileJson,
    label: 'inputSchema',
    body: 'JSON Schema for the arguments.',
    sample: '{ project, task }',
  },
  {
    icon: Code2,
    label: 'handler',
    body: 'Async function → returns TextContent.',
    sample: 'async def call_tool(...)',
  },
]

export function ToolAnatomy() {
  return (
    <SlideShell className="justify-start gap-10">
      <SlideHeader
        title="Anatomy of a tool"
        subtitle="The whole surface area. Everything else is plumbing the SDK gives you."
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {parts.map((part, i) => {
          const Icon = part.icon
          return (
            <motion.div
              key={part.label}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.18 }}
              className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-7 shadow-[var(--shadow-card)]"
            >
              <Icon className="h-9 w-9 text-[var(--deck-accent)]" />
              <p className="font-mono text-2xl font-semibold">{part.label}</p>
              <p className="text-lg leading-relaxed text-muted-foreground">{part.body}</p>
              <code className="mt-auto rounded-lg bg-black/30 px-3 py-2 font-mono text-base text-[var(--deck-accent)]">
                {part.sample}
              </code>
            </motion.div>
          )
        })}
      </div>
    </SlideShell>
  )
}
