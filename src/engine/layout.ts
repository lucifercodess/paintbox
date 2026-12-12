import type { ElementNode, Node } from './dom'
import { computeStyle, fontString, ROOT_STYLE, type Style } from './style'

export type Measure = (text: string, font: string) => number

export type DrawCommand =
  | { kind: 'rect'; x: number; y: number; width: number; height: number; color: string }
  | { kind: 'text'; x: number; y: number; text: string; font: string; color: string; size: number; underline: boolean }

export interface LayoutResult {
  commands: DrawCommand[]
  height: number
}

interface Word {
  text: string
  style: Style
  breakBefore?: boolean // from <br>
  space: boolean // a space comes before this word
}

const LINE_HEIGHT = 1.2

/** Turns the inline children of a block into a flat list of styled words. */
function collectInline(nodes: Node[], style: Style, out: Word[]) {
  for (const node of nodes) {
    if (node.type === 'text') {
      if (style.whiteSpace === 'pre') {
        node.text.split('\n').forEach((line, i) => out.push({ text: line, style, breakBefore: i > 0, space: false }))
        continue
      }
      const parts = node.text.split(/[ \t\r\n]+/)
      parts.forEach((part, i) => {
        const leadingSpace = i > 0 || /^[ \t\r\n]/.test(node.text)
        if (part) out.push({ text: part, style, space: leadingSpace })
      })
      if (/[ \t\r\n]$/.test(node.text)) out.push({ text: '', style, space: true })
      continue
    }
    const s = computeStyle(node, style)
    if (s.display === 'none') continue
    if (node.tag === 'br') {
      out.push({ text: '', style: s, breakBefore: true, space: false })
      continue
    }
    collectInline(node.children, s, out)
  }
}

function isBlockLevel(node: Node, parent: Style): boolean {
  if (node.type === 'text') return false
  const d = computeStyle(node, parent).display
  return d === 'block' || d === 'list-item'
}

/** Lays out a run of words into lines, left to right, wrapping at the available width. */
function layoutLines(words: Word[], x: number, y: number, width: number, measure: Measure, commands: DrawCommand[]): number {
  let lineWords: { word: Word; x: number; width: number }[] = []
  let cursor = x
  const flush = () => {
    if (!lineWords.length) return
    const maxSize = Math.max(...lineWords.map((w) => w.word.style.fontSize))
    const lineHeight = maxSize * LINE_HEIGHT
    for (const w of lineWords) {
      if (!w.word.text) continue
      const s = w.word.style
      // Baseline sits about 80% of the way down a line box.
      commands.push({ kind: 'text', x: w.x, y: y + lineHeight * 0.8, text: w.word.text, font: fontString(s), color: s.color, size: s.fontSize, underline: s.underline })
    }
    y += lineHeight
    lineWords = []
    cursor = x
  }
  for (const word of words) {
    if (word.breakBefore) {
      if (!lineWords.length) lineWords.push({ word, x: cursor, width: 0 })
      flush()
      if (!word.text) continue
    }
    const font = fontString(word.style)
    const spaceWidth = word.space && lineWords.length ? measure(' ', font) : 0
    const w = measure(word.text, font)
    if (lineWords.length && cursor + spaceWidth + w > x + width) flush()
    const start = cursor + (lineWords.length ? spaceWidth : 0)
    lineWords.push({ word, x: start, width: w })
    cursor = start + w
  }
  // A trailing empty word (just a space) should not create a line on its own.
  if (lineWords.some((w) => w.word.text)) flush()
  return y
}

function layoutBlock(el: ElementNode, style: Style, x: number, y: number, width: number, measure: Measure, commands: DrawCommand[]): number {
  y += style.marginTop
  const left = x + style.marginLeft + style.paddingLeft
  const innerWidth = Math.max(0, width - style.marginLeft * 2 - style.paddingLeft)
  const bgIndex = commands.length
  const top = y

  if (el.tag === 'hr') {
    commands.push({ kind: 'rect', x: left, y: y + 8, width: innerWidth, height: 1, color: '#888888' })
    return y + 17 + style.marginBottom
  }
  if (style.display === 'list-item') {
    commands.push({ kind: 'text', x: left - 16, y: y + style.fontSize * LINE_HEIGHT * 0.8, text: '•', font: fontString(style), color: style.color, size: style.fontSize, underline: false })
  }

  let inline: Node[] = []
  const flushInline = () => {
    if (!inline.length) return
    const words: Word[] = []
    collectInline(inline, style, words)
    y = layoutLines(words, left, y, innerWidth, measure, commands)
    inline = []
  }
  for (const child of el.children) {
    if (isBlockLevel(child, style)) {
      flushInline()
      const childStyle = computeStyle(child as ElementNode, style)
      y = layoutBlock(child as ElementNode, childStyle, left, y, innerWidth, measure, commands)
    } else if (child.type === 'element' && computeStyle(child, style).display === 'none') {
      continue
    } else {
      inline.push(child)
    }
  }
  flushInline()

  if (style.background) {
    commands.splice(bgIndex, 0, { kind: 'rect', x: left - style.paddingLeft, y: top, width: innerWidth + style.paddingLeft, height: y - top, color: style.background })
  }
  return y + style.marginBottom
}

export function layout(doc: ElementNode, viewportWidth: number, measure: Measure): LayoutResult {
  const commands: DrawCommand[] = []
  const html = doc.children.find((n): n is ElementNode => n.type === 'element' && n.tag === 'html')
  const body = (html ?? doc).children.find((n): n is ElementNode => n.type === 'element' && n.tag === 'body')
  // Pages without <html>/<body> still render: the document itself acts as the body.
  const root = body ?? html ?? doc
  const rootStyle = computeStyle(body ? root : { type: 'element', tag: 'body', attrs: {}, children: [] }, ROOT_STYLE)
  const height = layoutBlock(root, rootStyle, 0, 0, viewportWidth, measure, commands)
  return { commands, height }
}
