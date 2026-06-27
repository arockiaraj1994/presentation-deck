import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'
import { highlightPython } from '@/lib/pythonHighlight'

const version1 = `def calc(a, b, op):
    if op == '+':
        r = a + b
    elif op == '-':
        r = a - b
    else:
        r = a / b
    return r`

const version2 = `ADD = '+'
SUBTRACT = '-'

def calculate(first, second, operator):
    if operator == ADD:
        result = first + second
    elif operator == SUBTRACT:
        result = first - second
    else:
        result = first / second
    return result`

function CodeBlock({ label, code }: { label: string; code: string }) {
  return (
    <div className="flex min-h-0 flex-col">
      <p className="mb-3 text-lg font-semibold text-[var(--deck-accent)]">{label}</p>
      <pre className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 p-5 font-mono text-[15px] leading-[1.45] shadow-[var(--shadow-card)]">
        <code>{highlightPython(code)}</code>
      </pre>
    </div>
  )
}

export function CodeCompare() {
  return (
    <SlideShell className="justify-start">
      <SlideHeader
        title="Both compile. Both run."
        subtitle="Both are right. But only one matches your team's best practices."
      />
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
        <CodeBlock label="Version 1" code={version1} />
        <CodeBlock label="Version 2" code={version2} />
      </div>
    </SlideShell>
  )
}
