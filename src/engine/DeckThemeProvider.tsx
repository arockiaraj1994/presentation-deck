import { createContext, useContext, type ReactNode } from 'react'
import type { DeckTheme } from '@/types'

const DeckThemeContext = createContext<DeckTheme>({
  accent: 'hsl(142 76% 36%)',
  mode: 'dark',
})

export function DeckThemeProvider({
  theme,
  children,
}: {
  theme: DeckTheme
  children: ReactNode
}) {
  const style = {
    '--deck-accent': theme.accent,
  } as React.CSSProperties

  return (
    <DeckThemeContext.Provider value={theme}>
      <div
        className={theme.mode === 'dark' ? 'dark min-h-screen w-full' : 'min-h-screen w-full'}
        style={style}
      >
        {children}
      </div>
    </DeckThemeContext.Provider>
  )
}

export function useDeckTheme() {
  return useContext(DeckThemeContext)
}
