import { describe, expect, it } from 'vitest'
import { placeLabels } from './placeLabels'
import type { Rect } from './placeLabels'

const frame = { width: 400, height: 300 }
const point = (id: string, x: number, y: number) => ({
  id,
  x,
  y,
  radius: 20,
  label: { width: 100, height: 30 },
})

describe('placeLabels', () => {
  it('puts a label on the right when there is room', () => {
    expect(placeLabels([point('a', 100, 100)], frame, 8)).toEqual({ a: 'right' })
  })

  it('moves a label off the frame’s edge and away from a neighboring circle', () => {
    expect(placeLabels([point('a', 380, 100)], frame, 8)).toEqual({ a: 'left' })
    expect(placeLabels([point('a', 200, 100), point('b', 260, 100)], frame, 8)).toEqual({
      a: 'left',
      b: 'right',
    })
  })

  it('keeps clear of the map’s own buttons', () => {
    const buttons: Rect = [150, 60, 400, 110]
    expect(placeLabels([point('a', 130, 100)], frame, 8, [buttons])).toEqual({ a: 'left' })
  })

  it('uses a corner when all four sides are taken', () => {
    const walls: Rect[] = [
      [225, 140, 240, 160],
      [160, 140, 175, 160],
      [195, 175, 205, 190],
      [195, 110, 205, 125],
    ]
    expect(placeLabels([point('a', 200, 150)], frame, 8, walls)).toEqual({ a: 'belowRight' })
  })

  it('leaves a place unlabeled when every side is taken', () => {
    const crowd = [point('a', 200, 150), point('b', 200, 150)]
    const tiny = { width: 240, height: 190 }
    expect(placeLabels(crowd, tiny, 8, [[0, 0, 240, 130]]).b).toBeUndefined()
  })
})
