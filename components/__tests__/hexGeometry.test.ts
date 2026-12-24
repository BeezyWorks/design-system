import {hexagon, hexagonFill, toPath} from '../HexTabs/hexGeometry'

const area = (points: [number, number][]) =>
  Math.abs(
    points.reduce((sum, [x, y], i) => {
      const [nx, ny] = points[(i + 1) % points.length]
      return sum + x * ny - nx * y
    }, 0) / 2,
  )

describe('hexagonFill', () => {
  const whole = area(hexagon(5, 7, 60))

  it('is nothing at 0 and the whole hexagon at 1', () => {
    expect(hexagonFill(5, 7, 60, 0)).toEqual([])
    expect(toPath([])).toBe('')
    expect(area(hexagonFill(5, 7, 60, 1))).toBeCloseTo(whole)
  })

  it.each([0.02, 0.1, 1 / 6, 0.4, 0.5, 5 / 6, 0.95])(
    'covers exactly its share of the area (%p)',
    (fraction) => {
      expect(area(hexagonFill(5, 7, 60, fraction)) / whole).toBeCloseTo(
        fraction,
      )
    },
  )

  it('clamps out-of-range progress', () => {
    expect(area(hexagonFill(5, 7, 60, 3))).toBeCloseTo(whole)
    expect(hexagonFill(5, 7, 60, -1)).toEqual([])
  })
})
