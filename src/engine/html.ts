import { element, text, type ElementNode } from './dom'

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const RAW_TEXT = new Set(['script', 'style', 'title'])

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', mdash: '—', ndash: '–', hellip: '…' }

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return Number.isFinite(n) ? String.fromCodePoint(n) : m
    }
    return ENTITIES[code.toLowerCase()] ?? m
  })
}

function parseAttrs(src: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '')
  return attrs
}

/**
 * A small, forgiving HTML parser. It handles tags, attributes, void elements, comments,
 * doctype, entities and raw-text elements. It does not do the HTML5 tree-building rules
 * (implied tags, misnested formatting, tables): unknown closing tags are ignored and
 * unclosed tags are closed at the end.
 */
export function parseHTML(src: string): ElementNode {
  const root = element('#document')
  const stack: ElementNode[] = [root]
  const top = () => stack[stack.length - 1]
  let i = 0
  while (i < src.length) {
    if (src.startsWith('<!--', i)) {
      const end = src.indexOf('-->', i + 4)
      i = end < 0 ? src.length : end + 3
      continue
    }
    if (src.startsWith('<!', i) || src.startsWith('<?', i)) {
      const end = src.indexOf('>', i)
      i = end < 0 ? src.length : end + 1
      continue
    }
    if (src[i] === '<' && src[i + 1] === '/') {
      const end = src.indexOf('>', i)
      const tag = src.slice(i + 2, end < 0 ? src.length : end).trim().toLowerCase()
      i = end < 0 ? src.length : end + 1
      const idx = stack.map((n) => n.tag).lastIndexOf(tag)
      if (idx > 0) stack.length = idx
      continue
    }
    if (src[i] === '<' && /[a-zA-Z]/.test(src[i + 1] ?? '')) {
      const end = src.indexOf('>', i)
      if (end < 0) break
      let inner = src.slice(i + 1, end)
      const selfClosing = inner.endsWith('/')
      if (selfClosing) inner = inner.slice(0, -1)
      const nameEnd = inner.search(/[\s/]|$/)
      const tag = inner.slice(0, nameEnd).toLowerCase()
      const el = element(tag, parseAttrs(inner.slice(nameEnd)))
      top().children.push(el)
      i = end + 1
      if (RAW_TEXT.has(tag)) {
        const close = src.toLowerCase().indexOf(`</${tag}`, i)
        const body = src.slice(i, close < 0 ? src.length : close)
        if (body) el.children.push(text(tag === 'title' ? decodeEntities(body) : body))
        const closeEnd = close < 0 ? src.length : src.indexOf('>', close)
        i = closeEnd < 0 ? src.length : closeEnd + 1
      } else if (!VOID.has(tag) && !selfClosing) {
        stack.push(el)
      }
      continue
    }
    const next = src.indexOf('<', i + 1)
    const chunk = src.slice(i, next < 0 ? src.length : next)
    top().children.push(text(decodeEntities(chunk)))
    i = next < 0 ? src.length : next
  }
  return root
}
