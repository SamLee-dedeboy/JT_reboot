// Helpers shared by the upstream restoration charts.
import { useEffect, useState } from 'react'
import { chart } from '@/theme'

/** 1.5M, -842.4K, 630, 6.4: one decimal above a thousand, whole tens, small values to 0.1. */
export function compactNumber(value: number) {
  const absolute = Math.abs(value)
  if (absolute >= 1_000_000)
    return `${(value / 1_000_000).toFixed(absolute % 1_000_000 === 0 ? 0 : 1)}M`
  if (absolute >= 1_000) return `${(value / 1_000).toFixed(absolute % 1_000 === 0 ? 0 : 1)}K`
  if (absolute >= 10 || Number.isInteger(value)) return Math.round(value).toLocaleString('en-US')
  return value.toFixed(1)
}

/** Ticks and labels on the loss side of zero. */
export const LOSS_COLOR = chart.watershed.loss

/** Tracks an element's rendered width, for marks laid out in pixels. */
export function useElementWidth() {
  const [element, setElement] = useState<HTMLElement | null>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    if (!element) return undefined
    const update = () => setWidth(element.getBoundingClientRect().width)
    update()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])

  return [setElement, width] as const
}

export interface StackPiece {
  x: number
  width: number
}

/**
 * Lays values end to end, `max` filling `length`. A small but nonzero piece is drawn
 * `minLength` long, taken from the largest piece, so the stack still ends at its true total.
 */
export function stackPieces(
  values: number[],
  max: number,
  length: number,
  minLength: number,
): StackPiece[] {
  const widths = values.map((value) => (max > 0 ? (value / max) * length : 0))
  let added = 0
  const drawn = widths.map((width) => {
    if (width <= 0 || width >= minLength) return width
    added += minLength - width
    return minLength
  })
  const largest = drawn.indexOf(Math.max(...drawn))
  drawn[largest] = Math.max(0, drawn[largest] - added)
  let x = 0
  return drawn.map((width) => {
    const piece = { x, width }
    x += width
    return piece
  })
}
