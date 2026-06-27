import '@/lib/fonts.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Hub } from '@/app/Hub'
import { Notes } from '@/app/Notes'
import { Present } from '@/app/Present'
import { Remote } from '@/app/Remote'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { DeckThemeProvider } from '@/engine/DeckThemeProvider'

import { defaultTheme } from '@/lib/theme'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <DeckThemeProvider theme={defaultTheme}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Hub />} />
          <Route path="/present/:deckId" element={<Present />} />
          <Route path="/present/:deckId/notes" element={<Notes />} />
          <Route path="/remote/:sessionId" element={<Remote />} />
        </Routes>
      </BrowserRouter>
      </DeckThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)
