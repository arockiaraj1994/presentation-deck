import { motion } from 'framer-motion'
import { ArrowRight, Monitor, Server, Wrench } from 'lucide-react'
import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'

const clients = ['Cursor', 'Claude Code', 'Windsurf']
const steps = ['list_tools()', 'call_tool(name, args)', 'TextContent → model']

export function McpToolFlow() {
  return (
    <SlideShell className="justify-start gap-8">
      <SlideHeader
        title="MCP: client → server → tool"
        subtitle={
          <>
            A standard way for any AI editor to call <em>your</em> server&apos;s tools. &ldquo;REST for
            agents.&rdquo;
          </>
        }
      />

      <div className="grid min-h-0 flex-1 grid-cols-[1fr_auto_1fr_auto_1.1fr] items-center gap-4">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">Clients</p>
          {clients.map((name, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.15 }}
              className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3 shadow-[var(--shadow-card)]"
            >
              <Monitor className="h-5 w-5 text-[var(--deck-accent)]" />
              <span className="text-lg">{name}</span>
            </motion.div>
          ))}
        </div>

        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-[var(--deck-accent)]"
        >
          <ArrowRight className="h-7 w-7" />
        </motion.div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl border-2 border-[var(--deck-accent)] bg-card p-6 text-center shadow-[var(--shadow-elevated)]"
        >
          <Server className="mx-auto mb-3 h-10 w-10 text-[var(--deck-accent)]" />
          <p className="text-xl font-bold">MCP Server</p>
          <p className="mt-2 text-sm text-muted-foreground">Python · mcp SDK + Starlette</p>
          <p className="mt-4 rounded-full bg-[var(--deck-accent)]/20 px-3 py-1 text-sm">
            HTTP + SSE
          </p>
        </motion.div>

        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 2, delay: 0.5 }}
          className="text-[var(--deck-accent)]"
        >
          <ArrowRight className="h-7 w-7" />
        </motion.div>

        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-wider text-muted-foreground">The flow</p>
          {steps.map((name, i) => (
            <motion.div
              key={name}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.15 }}
              className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3 shadow-[var(--shadow-card)]"
            >
              <Wrench className="h-5 w-5 text-[var(--deck-accent)]" />
              <span className="font-mono text-base">{name}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <p className="text-lg text-muted-foreground">
        The client lists tools, the model picks one, the server runs it and returns text.
      </p>
    </SlideShell>
  )
}
