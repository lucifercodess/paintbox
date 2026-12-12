import type { DrawCommand } from './layout'

export function paint(ctx: CanvasRenderingContext2D, commands: DrawCommand[], width: number, height: number) {
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)
  for (const c of commands) {
    if (c.kind === 'rect') {
      ctx.fillStyle = c.color
      ctx.fillRect(c.x, c.y, c.width, c.height)
    } else {
      ctx.font = c.font
      ctx.fillStyle = c.color
      ctx.textBaseline = 'alphabetic'
      ctx.fillText(c.text, c.x, c.y)
      if (c.underline) {
        const w = ctx.measureText(c.text).width
        ctx.fillRect(c.x, c.y + Math.max(1, c.size * 0.1), w, Math.max(1, c.size / 16))
      }
    }
  }
}

/** Measures text with a real canvas, so layout matches what gets painted. */
export function canvasMeasure(): (text: string, font: string) => number {
  const ctx = document.createElement('canvas').getContext('2d')!
  const cache = new Map<string, number>()
  return (text, font) => {
    const key = font + '\u0000' + text
    let w = cache.get(key)
    if (w === undefined) {
      ctx.font = font
      w = ctx.measureText(text).width
      cache.set(key, w)
    }
    return w
  }
}
