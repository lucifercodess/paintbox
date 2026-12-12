export interface ElementNode {
  type: 'element'
  tag: string
  attrs: Record<string, string>
  children: Node[]
}

export interface TextNode {
  type: 'text'
  text: string
}

export type Node = ElementNode | TextNode

export function element(tag: string, attrs: Record<string, string> = {}, children: Node[] = []): ElementNode {
  return { type: 'element', tag, attrs, children }
}

export function text(t: string): TextNode {
  return { type: 'text', text: t }
}
