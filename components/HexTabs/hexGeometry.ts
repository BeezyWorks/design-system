export type Point = [x: number, y: number]

/** Height of a pointy-top regular hexagon of this width. */
export const hexHeight = (width: number) => (width * 2) / Math.sqrt(3)

export const toPath = (points: Point[]) =>
  points.length
    ? `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`
    : ''

/** A pointy-top hexagon whose bounding box starts at (x, y). */
export function hexagon(x: number, y: number, width: number): Point[] {
  const h = hexHeight(width)
  return [
    [x + width / 2, y],
    [x + width, y + h / 4],
    [x + width, y + (h * 3) / 4],
    [x + width / 2, y + h],
    [x, y + (h * 3) / 4],
    [x, y + h / 4],
  ]
}

/** How high (0–1) liquid stands in a pointy-top hexagon when it fills a
 * `fraction` of its area. The bottom point is a sixth of the area in a
 * quarter of the height, so a little progress already shows. */
export function fillLevel(fraction: number): number {
  const f = Math.max(0, Math.min(1, fraction))
  if (f <= 1 / 6) return Math.sqrt(f * 6) / 4
  if (f >= 5 / 6) return 1 - Math.sqrt((1 - f) * 6) / 4
  return 1 / 4 + ((f - 1 / 6) * 3) / 4
}

/** The bottom part of that hexagon covering a `fraction` (0–1) of its area,
 * as if filled with liquid. */
export function hexagonFill(
  x: number,
  y: number,
  width: number,
  fraction: number,
): Point[] {
  const f = fillLevel(fraction)
  if (f === 0) return []
  const h = hexHeight(width)
  const level = y + h * (1 - f)
  const out: Point[] = []
  const points = hexagon(x, y, width)
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length]
    if (a[1] >= level) out.push(a)
    if (a[1] >= level !== b[1] >= level) {
      const t = (level - a[1]) / (b[1] - a[1])
      out.push([a[0] + (b[0] - a[0]) * t, level])
    }
  })
  return out
}
