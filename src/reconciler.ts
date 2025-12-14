import ReactReconciler from 'react-reconciler';
import type {StyleNode} from './types.js';

declare module 'react-reconciler' {
    interface Reconciler<Container, Instance, TextInstance, SuspenseInstance, FormInstance, PublicInstance> {
        updateContainerSync(element: React.ReactNode, container: unknown, parentComponent?: null): void;
        flushSyncWork(): void;
    }
}

// DefaultEventPriority from react-reconciler/constants
const DefaultEventPriority = 32;

// Persistence mode reconciler - tree is replaced atomically on updates
export const reconciler = ReactReconciler({
    isPrimaryRenderer: true,
    supportsMutation: false,
    supportsPersistence: true,

    createInstance(type: StyleNode['type'], props: Record<string, unknown>): StyleNode {
        const {children: _, ...rest} = props;
        return {type, props: rest, children: []};
    },

    createTextInstance() {
        throw new Error('Text nodes are not supported');
    },

    // Called during initial render to build parent-child relationships
    appendInitialChild(parent: StyleNode, child: StyleNode) {
        parent.children.push(child);
    },

    // Persistence mode: create a new child set for container updates
    createContainerChildSet: (): StyleNode[] => [],

    appendChildToContainerChildSet(childSet: StyleNode[], child: StyleNode) {
        childSet.push(child);
    },

    finalizeContainerChildren() {},

    replaceContainerChildren(container: {children: StyleNode[]}, newChildren: StyleNode[]) {
        container.children = newChildren;
    },

    // Clone node with new props/children for updates
    cloneInstance(node: StyleNode, _type: string, _oldProps: Record<string, unknown>, newProps: Record<string, unknown>, keepChildren: boolean, newChildSet: StyleNode[] | null): StyleNode {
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
    getPublicInstance: (node: StyleNode) => node,
    prepareForCommit: () => null,
    resetAfterCommit() {},
    preparePortalMount() {},
    scheduleTimeout: setTimeout,
    cancelTimeout: clearTimeout,
    noTimeout: -1,
    // @ts-expect-error - 'getCurrentEventPriority' does not exist in type 'HostConfig'
    getCurrentEventPriority: () => DefaultEventPriority,
    resolveUpdatePriority: () => DefaultEventPriority,
    getCurrentUpdatePriority: () => DefaultEventPriority,
    setCurrentUpdatePriority() {},
    resolveEventTimeStamp: () => -1.1,
    resolveEventType: () => null,
    trackSchedulerEvent() {},
    requestPostPaintCallback() {},
    maySuspendCommit: () => false,
    preloadInstance: () => true,
    startSuspendingCommit() {},
    suspendInstance() {},
    waitForCommitToBeReady: () => null,
    detachDeletedInstance() {},
    getInstanceFromNode: () => null,
    prepareScopeUpdate() {},
    getInstanceFromScope: () => null,
    beforeActiveInstanceBlur() {},
    afterActiveInstanceBlur() {},
    supportsHydration: false,
});
