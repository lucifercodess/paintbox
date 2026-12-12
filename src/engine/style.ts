import type { ElementNode } from './dom'

export interface Style {
  display: 'block' | 'inline' | 'none' | 'list-item'
  fontSize: number
  fontWeight: 'normal' | 'bold'
  fontStyle: 'normal' | 'italic'
  fontFamily: 'sans' | 'serif' | 'mono'
  color: string
  background: string | null
  marginTop: number
  marginBottom: number
  marginLeft: number
  paddingLeft: number
  underline: boolean
  whiteSpace: 'normal' | 'pre'
}

const BLOCK = new Set(['html', 'body', 'div', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'section', 'article', 'header', 'footer', 'main', 'nav', 'aside', 'blockquote', 'pre', 'form', 'hr', 'figure', 'figcaption', 'address', 'table', 'tr', 'dl', 'dt', 'dd'])
const HIDDEN = new Set(['head', 'script', 'style', 'title', 'meta', 'link', 'template'])
const HEADING_SIZE: Record<string, number> = { h1: 2, h2: 1.5, h3: 1.17, h4: 1, h5: 0.83, h6: 0.67 }

export const ROOT_STYLE: Style = {
  display: 'block',
  fontSize: 16,
  fontWeight: 'normal',
  fontStyle: 'normal',
  fontFamily: 'serif',
  color: '#000000',
  background: null,
  marginTop: 0,
  marginBottom: 0,
  marginLeft: 0,
  paddingLeft: 0,
  underline: false,
  whiteSpace: 'normal',
}

/** Browser-like default styles for an element, before any inline style. */
function defaults(el: ElementNode, parent: Style): Style {
  const tag = el.tag
  const s: Style = {
    ...parent,
    display: HIDDEN.has(tag) ? 'none' : tag === 'li' ? 'list-item' : BLOCK.has(tag) ? 'block' : 'inline',
    background: null,
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    paddingLeft: 0,
  }
  if (tag === 'body') s.marginTop = s.marginBottom = s.marginLeft = 8
  if (tag in HEADING_SIZE) {
    s.fontSize = 16 * HEADING_SIZE[tag]
    s.fontWeight = 'bold'
    s.marginTop = s.marginBottom = Math.round(s.fontSize * 0.67)
  }
  if (tag === 'p' || tag === 'ul' || tag === 'ol' || tag === 'blockquote' || tag === 'pre') s.marginTop = s.marginBottom = 16
  if (tag === 'ul' || tag === 'ol') s.paddingLeft = 40
  if (tag === 'blockquote') s.marginLeft = 40
  if (tag === 'b' || tag === 'strong' || tag === 'th') s.fontWeight = 'bold'
  if (tag === 'i' || tag === 'em') s.fontStyle = 'italic'
  if (tag === 'pre' || tag === 'code') s.fontFamily = 'mono'
  if (tag === 'pre') s.whiteSpace = 'pre'
  if (tag === 'small') s.fontSize = parent.fontSize * 0.83
  if (tag === 'a') {
    s.color = '#0000ee'
    s.underline = true
  }
  return s
}

/** Only a handful of inline style properties are understood so far. */
function applyInline(s: Style, css: string) {
  for (const decl of css.split(';')) {
    const [rawProp, ...rest] = decl.split(':')
    const prop = rawProp?.trim().toLowerCase()
    const value = rest.join(':').trim()
    if (!prop || !value) continue
    if (prop === 'color') s.color = value
    else if (prop === 'background' || prop === 'background-color') s.background = value
    else if (prop === 'font-size' && value.endsWith('px')) s.fontSize = parseFloat(value)
    else if (prop === 'font-weight') s.fontWeight = value === 'bold' || parseInt(value) >= 600 ? 'bold' : 'normal'
    else if (prop === 'font-style') s.fontStyle = value === 'italic' ? 'italic' : 'normal'
    else if (prop === 'display' && (value === 'block' || value === 'inline' || value === 'none')) s.display = value
  }
}

export function computeStyle(el: ElementNode, parent: Style): Style {
  const s = defaults(el, parent)
  if (el.attrs.style) applyInline(s, el.attrs.style)
  return s
}

export function fontString(s: Style): string {
  const family = s.fontFamily === 'mono' ? 'monospace' : s.fontFamily === 'sans' ? 'sans-serif' : 'serif'
  return `${s.fontStyle === 'italic' ? 'italic ' : ''}${s.fontWeight === 'bold' ? 'bold ' : ''}${s.fontSize}px ${family}`
}
