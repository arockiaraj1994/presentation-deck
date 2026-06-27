import type { ReactNode } from 'react'

const LINE_PATTERN =
  /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(#.*$)|(\b(?:def|if|elif|else|return|for|in|async|await|import|from|not|and|or|None|True|False|list)\b)|(@\w+)|(\b[A-Z][A-Z0-9_]*\b)|(\b[A-Z][a-zA-Z0-9_]*\b)|(\b[a-zA-Z_][a-zA-Z0-9_]*\b)|([+\-*/=():,\[\]{}])|(\s+)/g

export function highlightPython(code: string): ReactNode[] {
  return code.split('\n').map((line, lineIndex) => (
    <div key={lineIndex} className="whitespace-pre">
      {tokenizeLine(line)}
    </div>
  ))
}

function tokenizeLine(line: string): ReactNode[] {
  const parts: ReactNode[] = []
  let match: RegExpExecArray | null
  let key = 0

  while ((match = LINE_PATTERN.exec(line)) !== null) {
    const [text, stringLit, comment, keyword, decorator, constant, className, identifier, symbol, space] =
      match

    if (stringLit) {
      parts.push(
        <span key={key++} className="text-amber-300">
          {text}
        </span>,
      )
    } else if (comment) {
      parts.push(
        <span key={key++} className="text-emerald-500/80">
          {text}
        </span>,
      )
    } else if (keyword) {
      parts.push(
        <span key={key++} className="text-violet-400">
          {text}
        </span>,
      )
    } else if (decorator) {
      parts.push(
        <span key={key++} className="text-yellow-300">
          {text}
        </span>,
      )
    } else if (constant) {
      parts.push(
        <span key={key++} className="text-cyan-300">
          {text}
        </span>,
      )
    } else if (className) {
      parts.push(
        <span key={key++} className="text-sky-300">
          {text}
        </span>,
      )
    } else if (identifier) {
      const before = line.slice(0, match.index)
      const isDefName = /\bdef\s*$/.test(before)
      parts.push(
        <span key={key++} className={isDefName ? 'text-sky-400' : 'text-slate-200'}>
          {text}
        </span>,
      )
    } else if (symbol) {
      parts.push(
        <span key={key++} className="text-slate-400">
          {text}
        </span>,
      )
    } else if (space) {
      parts.push(<span key={key++}>{text}</span>)
    }
  }

  return parts
}
