import { describe, expect, it } from 'vitest'
import type { ElementNode } from './dom'
import { decodeEntities, parseHTML } from './html'
import { layout } from './layout'

// Every character is half the font size wide, which keeps line breaking predictable.
const fakeMeasure = (text: string, font: string) => text.length * (parseFloat(font.match(/(\d+(?:\.\d+)?)px/)![1]) / 2)

const tags = (n: ElementNode): string[] => n.children.flatMap((c) => (c.type === 'element' ? [c.tag, ...tags(c)] : []))

describe('html parser', () => {
  it('builds a tree with attributes and void elements', () => {
    const doc = parseHTML('<!doctype html><html><body><p class="x">Hi<br>there <img src="a.png"></p></body></html>')
    expect(tags(doc)).toEqual(['html', 'body', 'p', 'br', 'img'])
    const p = ((doc.children[0] as ElementNode).children[0] as ElementNode).children[0] as ElementNode
    expect(p.attrs.class).toBe('x')
  })

  it('skips comments and keeps script text raw', () => {
    const doc = parseHTML('<div><!-- no --><script>if (a < b) {}</script>ok</div>')
    const div = doc.children[0] as ElementNode
    const script = div.children[0] as ElementNode
    expect(script.tag).toBe('script')
    expect(script.children[0]).toEqual({ type: 'text', text: 'if (a < b) {}' })
    expect(div.children[1]).toEqual({ type: 'text', text: 'ok' })
  })

  it('decodes entities', () => {
    expect(decodeEntities('a &amp; b &lt;3 &#65;&#x42; &nbsp;')).toBe('a & b <3 AB  ')
  })

  it('closes unclosed tags and ignores stray closing tags', () => {
    const doc = parseHTML('<div><p>one</span>two</div>')
    expect(tags(doc)).toEqual(['div', 'p'])
  })
})

describe('layout', () => {
  it('wraps words onto new lines at the available width', () => {
    const doc = parseHTML('<body style="font-size: 10px"><p>aaaa bbbb cccc</p></body>')
    // body has 8px margins, so 56 - 16 = 40px is left: room for "aaaa bbbb" (45px) is not, so one word per line
    const { commands } = layout(doc, 56, fakeMeasure)
    const words = commands.filter((c) => c.kind === 'text')
    expect(words.map((w) => (w.kind === 'text' ? w.text : ''))).toEqual(['aaaa', 'bbbb', 'cccc'])
    const ys = words.map((w) => w.y)
    expect(new Set(ys).size).toBe(3)
  })

  it('stacks blocks and skips hidden elements', () => {
    const doc = parseHTML('<head><title>T</title></head><body><h1>Big</h1><p>small</p><script>x</script></body>')
    const texts = layout(doc, 800, fakeMeasure).commands.filter((c) => c.kind === 'text')
    expect(texts.map((t) => (t.kind === 'text' ? t.text : ''))).toEqual(['Big', 'small'])
    expect(texts[0].y).toBeLessThan(texts[1].y)
  })

  it('draws a background behind a block and bullets for list items', () => {
    const doc = parseHTML('<body><div style="background: yellow">x</div><ul><li>one</li></ul></body>')
    const { commands } = layout(doc, 800, fakeMeasure)
    expect(commands[0]).toMatchObject({ kind: 'rect', color: 'yellow' })
    expect(commands.some((c) => c.kind === 'text' && c.text === '•')).toBe(true)
  })
})
