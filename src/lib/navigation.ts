export interface SlidePosition {
  slideIndex: number
  fragmentIndex: number
}

/** Clamp a position to valid bounds given per-slide fragment counts. */
export function clampPosition(pos: SlidePosition, counts: number[]): SlidePosition {
  if (counts.length === 0) return { slideIndex: 0, fragmentIndex: 0 }
  const slideIndex = Math.max(0, Math.min(pos.slideIndex, counts.length - 1))
  const maxFragment = counts[slideIndex] ?? 0
  const fragmentIndex = Math.max(0, Math.min(pos.fragmentIndex, maxFragment))
  return { slideIndex, fragmentIndex }
}

/** Advance one step: reveal the next fragment, else move to the next slide. */
export function stepForward(pos: SlidePosition, counts: number[]): SlidePosition {
  const max = counts[pos.slideIndex] ?? 0
  if (pos.fragmentIndex < max) {
    return { slideIndex: pos.slideIndex, fragmentIndex: pos.fragmentIndex + 1 }
  }
  if (pos.slideIndex < counts.length - 1) {
    return { slideIndex: pos.slideIndex + 1, fragmentIndex: 0 }
  }
  return pos
}

/** Go back one step: hide the last fragment, else move to the previous slide's last fragment. */
export function stepBackward(pos: SlidePosition, counts: number[]): SlidePosition {
  if (pos.fragmentIndex > 0) {
    return { slideIndex: pos.slideIndex, fragmentIndex: pos.fragmentIndex - 1 }
  }
  if (pos.slideIndex > 0) {
    const prev = pos.slideIndex - 1
    return { slideIndex: prev, fragmentIndex: counts[prev] ?? 0 }
  }
  return pos
}
