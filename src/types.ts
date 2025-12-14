export type StyleNode = {
  type: 'style' | 'source' | 'layer'
  props: Record<string, unknown>
  children: StyleNode[]
}
