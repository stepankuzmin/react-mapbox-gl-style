import ReactReconciler from 'react-reconciler';

declare module 'react-reconciler' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface Reconciler<Container, Instance, TextInstance, SuspenseInstance, FormInstance, PublicInstance> {
        updateContainerSync(element: React.ReactNode, container: unknown, parentComponent?: null): void;
        flushSyncWork(): void;
    }
}

/**
 * Internal node representation for the reconciler.
 *
 * Note: `props` never contains React's 'children' property - the reconciler
 * strips it during createInstance/cloneInstance and stores children separately
 * in the `children` array. This is enforced at compile-time via `children?: never`.
 */
export type Node = {
    type: 'style' | 'source' | 'layer' | 'terrain' | 'fog' | 'transition' | 'projection'
      | 'lights' | 'ambient-light' | 'directional-light' | 'flat-light' | 'schema';
    props: Record<string, unknown> & {children?: never};
    children: Node[];
};

// DefaultEventPriority from react-reconciler/constants
const DefaultEventPriority = 32;

// Persistence mode reconciler - tree is replaced atomically on updates
export const reconciler = ReactReconciler({
    isPrimaryRenderer: true,
    supportsMutation: false,
    supportsHydration: false,
    supportsPersistence: true,

    scheduleTimeout: setTimeout,
    cancelTimeout: clearTimeout,
    noTimeout: -1,

    createInstance(type: Node['type'], props: Node['props']): Node {
        const {children: _, ...rest} = props;
        return {type, props: rest, children: []};
    },

    createTextInstance() {
        throw new Error('Text nodes are not supported');
    },

    // Called during initial render to build parent-child relationships
    appendInitialChild(parent: Node, child: Node) {
        if (child.type === 'style') {
            throw new Error('<Style> components cannot be children of other components');
        }
        parent.children.push(child);
    },

    // Persistence mode: create a new child set for container updates
    createContainerChildSet: (): Node[] => [],

    appendChildToContainerChildSet(childSet: Node[], child: Node) {
        childSet.push(child);
    },

    finalizeContainerChildren() {},

    replaceContainerChildren(container: {children: Node[]}, newChildren: Node[]) {
        container.children = newChildren;
    },

    // Clone node with new props/children for updates
    // @ts-expect-error - React 19 signature differs from @types/react-reconciler
    cloneInstance(node: Node, _type: string, _oldProps: Record<string, unknown>, newProps: Record<string, unknown>, keepChildren: boolean, newChildSet: Node[] | null): Node {
        const {children: _, ...rest} = newProps;
        return {
            type: node.type,
            props: rest,
            children: keepChildren ? [...node.children] : (newChildSet || [])
        };
    },

    finalizeInitialChildren: () => false,
    shouldSetTextContent: () => false,
    getRootHostContext: () => ({}),
    getChildHostContext: (ctx: unknown) => ctx,
    getPublicInstance: (node: Node) => node,
    prepareForCommit: () => null,
    resetAfterCommit() {},
    trackSchedulerEvent() {},
    resolveUpdatePriority: () => DefaultEventPriority,
    getCurrentUpdatePriority: () => DefaultEventPriority,
    setCurrentUpdatePriority() {},
    resolveEventTimeStamp: () => -1.1,
    resolveEventType: () => null
});
