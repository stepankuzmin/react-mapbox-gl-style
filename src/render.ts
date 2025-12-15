import {validate as validateStyle} from '@mapbox/mapbox-gl-style-spec';
import {reconciler} from './reconciler.js';

import type {ReactElement} from 'react';
import type {StyleSpecification, SourcesSpecification, SourceSpecification, LayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Node} from './reconciler.js';

export function render(element: ReactElement): StyleSpecification {
    const container = {children: [] as Node[]};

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

    const [styleNode, ...rest] = container.children;

    if (!styleNode) {
        throw new Error('Root element must be a <Style> component');
    }

    if (rest.length > 0) {
        throw new Error('Only one root element allowed, got ' + container.children.length);
    }

    if (styleNode.type !== 'style') {
        throw new Error('Root element must be <Style>');
    }

    const sources: SourcesSpecification = {};
    const layers: LayerSpecification[] = [];

    for (const child of styleNode.children) {
        if (child.type === 'source') {
            const {id, ...rest} = child.props as {id: string} & SourceSpecification;
            sources[id] = rest;
        }
        else if (child.type === 'layer') {
            layers.push(child.props as LayerSpecification);
        }
    }

    const style = {
        ...styleNode.props as StyleSpecification,
        sources,
        layers
    };

    const errors = validateStyle(style);
    if (errors.length > 0) {
        const messages = errors.map(e => `  ${e.message}`).join('\n');
        throw new Error(`Style validation failed with ${errors.length} error(s):\n${messages}`);
    }

    return style;
}
