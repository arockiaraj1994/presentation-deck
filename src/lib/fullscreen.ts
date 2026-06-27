import { useEffect } from 'react'

/** Enter browser fullscreen for the presentation surface. */
export async function enterPresentationFullscreen(): Promise<boolean> {
  try {
    if (document.fullscreenElement) return true
    await document.documentElement.requestFullscreen()
    return true
  } catch {
    return false
  }
}

/** Try fullscreen on load; retry once on the first click or key press if blocked. */
export function useAutoPresentationFullscreen(enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return

    void enterPresentationFullscreen()

    const retry = () => {
      if (!document.fullscreenElement) void enterPresentationFullscreen()
    }
    window.addEventListener('pointerdown', retry, { once: true })
    window.addEventListener('keydown', retry, { once: true })
    return () => {
      window.removeEventListener('pointerdown', retry)
      window.removeEventListener('keydown', retry)
    }
  }, [enabled])
}
