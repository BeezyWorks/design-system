/** `color` at `alpha`, for the hex and rgb()/rgba() colors the themes use;
 * any other form comes back as it is. An existing alpha is multiplied. */
export const fadeColor = (color: string, alpha: number): string => {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color)
  if (hex) {
    const h =
      hex[1].length === 3
        ? hex[1]
            .split('')
            .map((c) => c + c)
            .join('')
        : hex[1]
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
    return `rgba(${r}, ${g}, ${b}, ${alpha})`
  }
  const rgb =
    /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(
      color,
    )
  if (rgb) {
    const a = (rgb[4] === undefined ? 1 : Number(rgb[4])) * alpha
    return `rgba(${rgb[1]}, ${rgb[2]}, ${rgb[3]}, ${a})`
  }
  return color
}
