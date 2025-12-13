import ReactReconciler from 'react-reconciler';
import React from 'react';

// DefaultEventPriority from react-reconciler/constants
const DefaultEventPriority = 32;

// A node in the style tree that gets converted to Mapbox Style JSON
type StyleNode = {
    type: 'style' | 'source' | 'layer';
    props: Record<string, unknown>;
    children: StyleNode[]
};

// Persistence mode reconciler - tree is replaced atomically on updates
const reconciler = ReactReconciler({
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
} as any);

export function render(element: React.ReactElement): StyleNode | null {
    const container = {children: [] as StyleNode[]};
    const root = reconciler.createContainer(
        container,
        0,     // tag
        null,  // hydrationCallbacks
        false, // isStrictMode
        null,  // concurrentUpdatesByDefaultOverride
        '',    // identifierPrefix
        () => {}, // onUncaughtError
        () => {}, // onCaughtError
        () => {}, // onRecoverableError
        () => {}, // transitionCallbacks
        null   // formState
    );
    reconciler.updateContainerSync(element, root, null);
    reconciler.flushSyncWork();
    return container.children[0] || null;
}

export function toStyleJSON(node: StyleNode): Record<string, unknown> {
    if (node.type !== 'style') {
        return {type: node.type, props: node.props};
    }

    const sources: Record<string, unknown> = {};
    const layers: unknown[] = [];

    for (const child of node.children) {
        if (child.type === 'source') {
            const {id, ...rest} = child.props as {id: string};
            sources[id] = rest;
        } else if (child.type === 'layer') {
            layers.push(child.props);
        }
    }

    return {version: node.props.version, sources, layers};
}

export function Style({version = 8, children}: {version?: number; children?: React.ReactNode}) {
    return React.createElement('style', {version}, children);
}

export function Source({id, type, url}: {id: string; type: string; url?: string}) {
    return React.createElement('source', {id, type, url});
}

export function Layer({id, type, source, paint}: {id: string; type: string; source?: string; paint?: Record<string, unknown>}) {
    return React.createElement('layer', {id, type, source, paint});
}