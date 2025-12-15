import {reconciler} from './reconciler.js';

import type {ReactElement} from 'react';
import type {StyleSpecification, SourceSpecification, LayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {StyleNode} from './reconciler.js';

export function render(element: ReactElement): StyleSpecification {
    const container = {children: [] as StyleNode[]};

    let renderError: Error | undefined;
    const captureError = (error: Error) => {
        renderError = error;
    };

    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const root = reconciler.createContainer(
        container,
        0, // tag
        null, // hydrationCallbacks
        false, // isStrictMode
        null, // concurrentUpdatesByDefaultOverride
        '', // identifierPrefix
        captureError, // onUncaughtError
        captureError, // onCaughtError
        () => {}, // onRecoverableError
        () => {}, // transitionCallbacks
        null // formState
    );

    reconciler.updateContainerSync(element, root, null);
    reconciler.flushSyncWork();

    if (renderError) {
        throw renderError;
    }

    const [node, ...rest] = container.children;

    if (!node) {
        throw new Error('Root element must be a <Style> component');
    }

    if (rest.length > 0) {
        throw new Error('Only one root element allowed, got ' + container.children.length);
    }

    if (node.type !== 'style') {
        throw new Error('Root element must be <Style>');
    }

    const sources: {[id: string]: SourceSpecification} = {};
    const layers: LayerSpecification[] = [];

    for (const child of node.children) {
        if (child.type === 'source') {
            const {id, ...rest} = child.props as {id: string} & SourceSpecification;
            sources[id] = rest as SourceSpecification;
        }
        else if (child.type === 'layer') {
            layers.push(child.props as LayerSpecification);
        }
    }

    return {version: node.props.version as 8, sources, layers};
}
