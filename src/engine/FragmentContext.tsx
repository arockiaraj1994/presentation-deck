import { createContext, useContext, type ReactNode } from 'react'
import { useReducedMotion } from '@/lib/useReducedMotion'

const FragmentContext = createContext(0)

export function FragmentProvider({ value, children }: { value: number; children: ReactNode }) {
  return <FragmentContext.Provider value={value}>{children}</FragmentContext.Provider>
}

export function useFragmentIndex(): number {
  return useContext(FragmentContext)
}

interface StepProps {
  /** Reveal once the deck has stepped to this fragment (1-based). */
  show: number
  children: ReactNode
  className?: string
}

/** Wraps content that should appear on a given step-through fragment. */
export function Step({ show, children, className }: StepProps) {
  const fragmentIndex = useFragmentIndex()
  const reduced = useReducedMotion()
  const visible = fragmentIndex >= show

  return (
    <div
      className={className}
      aria-hidden={!visible}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible || reduced ? 'none' : 'translateY(10px)',
        transition: reduced ? 'none' : 'opacity 250ms ease, transform 250ms ease',
        pointerEvents: visible ? undefined : 'none',
      }}
    >
      {children}
    </div>
  )
}
