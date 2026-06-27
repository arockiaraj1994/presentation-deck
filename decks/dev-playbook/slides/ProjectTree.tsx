import { ChevronDown, ChevronRight, File, Folder } from 'lucide-react'
import { useState } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { SlideShell } from '@/layouts/SlideLayouts'
import { SlideHeader } from '@/layouts/SlideHeader'

interface TreeNode {
  name: string
  required?: boolean
  children?: TreeNode[]
}

const tree: TreeNode[] = [
  { name: 'README.md' },
  { name: 'AGENTS.md', required: true },
  { name: 'INDEX.md', required: true },
  {
    name: 'core/',
    children: [
      { name: 'guardrails.md' },
      { name: 'definition-of-done.md' },
      { name: 'glossary.md' },
    ],
  },
  {
    name: 'architecture/',
    children: [{ name: 'overview.md' }, { name: 'decisions/' }, { name: 'diagrams/' }],
  },
  {
    name: 'languages/',
    children: [
      {
        name: 'typescript/',
        children: [{ name: 'standards.md' }, { name: 'testing.md' }, { name: 'anti-patterns.md' }],
      },
    ],
  },
  { name: 'patterns/', children: [{ name: '<name>.md' }] },
  { name: 'skills/', children: [{ name: '<action>.md' }] },
  {
    name: 'workflows/',
    children: [
      { name: 'new-feature.md' },
      { name: 'bug-fix.md' },
      { name: 'security-fix.md' },
      { name: 'refactor.md' },
    ],
  },
  {
    name: 'gates/',
    children: [{ name: 'README.md' }, { name: 'scripts/verify-*.sh' }],
  },
]

function TreeItem({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2)
  const hasChildren = node.children && node.children.length > 0

  if (!hasChildren) {
    return (
      <div
        className="flex items-center gap-2 py-1 text-lg"
        style={{ paddingLeft: depth * 20 }}
      >
        <File className="h-4 w-4 text-muted-foreground" />
        <span className={node.required ? 'font-semibold text-[var(--deck-accent)]' : ''}>
          {node.name}
          {node.required && ' *'}
        </span>
      </div>
    )
  }

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        className="flex w-full items-center gap-2 py-1 text-left text-lg hover:text-[var(--deck-accent)]"
        style={{ paddingLeft: depth * 20 }}
      >
        {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        <Folder className="h-4 w-4 text-[var(--deck-accent)]" />
        <span>{node.name}</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        {node.children!.map((child) => (
          <TreeItem key={child.name} node={child} depth={depth + 1} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

export function ProjectTree() {
  return (
    <SlideShell className="justify-start">
      <SlideHeader
        title="Project structure"
        subtitle="One directory per codebase · loaded at server startup"
      />
      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-border/60 bg-card p-6 shadow-[var(--shadow-card)]">
        {tree.map((node) => (
          <TreeItem key={node.name} node={node} />
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">* Required files</p>
    </SlideShell>
  )
}
