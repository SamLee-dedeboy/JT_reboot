// Which side of its circle each place's label goes on the vote map, so labels never cover each
// other or another circle. A place with no free side or corner goes unlabeled.
export type LabelSide =
  'right' | 'left' | 'below' | 'above' | 'belowRight' | 'belowLeft' | 'aboveRight' | 'aboveLeft'

export interface LabelPoint {
  id: string
  x: number
  y: number
  radius: number
  label: { width: number; height: number }
}

export type Rect = [left: number, top: number, right: number, bottom: number]

const SIDES: readonly LabelSide[] = [
  'right',
  'left',
  'below',
  'above',
  'belowRight',
  'belowLeft',
  'aboveRight',
  'aboveLeft',
]

/** How far along the radius a corner label starts, across and down: just outside the circle. */
export const CORNER_REACH = 0.75

const overlaps = (a: Rect, b: Rect) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]

/** Whether a label reaches into a circle: its nearest point is inside the circle. */
function covers([left, top, right, bottom]: Rect, { x, y, radius }: LabelPoint) {
  const dx = x - Math.min(Math.max(x, left), right)
  const dy = y - Math.min(Math.max(y, top), bottom)
  return Math.hypot(dx, dy) < radius
}

function labelRect({ x, y, radius, label }: LabelPoint, side: LabelSide, gap: number): Rect {
  const { width, height } = label
  if (side === 'right' || side === 'left') {
    const left = side === 'right' ? x + radius + gap : x - radius - gap - width
    return [left, y - height / 2, left + width, y + height / 2]
  }
  if (side !== 'below' && side !== 'above') {
    const reach = radius * CORNER_REACH + gap / 2
    const left = side === 'belowRight' || side === 'aboveRight' ? x + reach : x - reach - width
    const top = side === 'belowRight' || side === 'belowLeft' ? y + reach : y - reach - height
    return [left, top, left + width, top + height]
  }
  const top = side === 'below' ? y + radius + gap : y - radius - gap - height
  return [x - width / 2, top, x + width / 2, top + height]
}

/**
 * Earlier points choose first, so pass the most important ones first. `blocked` is what labels
 * must also keep clear of, such as the map's own buttons.
 */
export function placeLabels(
  points: readonly LabelPoint[],
  frame: { width: number; height: number },
  gap: number,
  blocked: readonly Rect[] = [],
): Record<string, LabelSide> {
  const taken: Rect[] = [...blocked]
  const sides: Record<string, LabelSide> = {}
  for (const point of points) {
    const side = SIDES.find((option) => {
      const rect = labelRect(point, option, gap)
      const inFrame =
        rect[0] >= 0 && rect[1] >= 0 && rect[2] <= frame.width && rect[3] <= frame.height
      return (
        inFrame &&
        !taken.some((other) => overlaps(rect, other)) &&
        !points.some((other) => other.id !== point.id && covers(rect, other))
      )
    })
    if (!side) continue
    sides[point.id] = side
    taken.push(labelRect(point, side, gap))
  }
  return sides
}
