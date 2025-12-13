// Internal node in the style tree
export type StyleNode = {
    type: 'style' | 'source' | 'layer';
    props: Record<string, unknown>;
    children: StyleNode[];
};
