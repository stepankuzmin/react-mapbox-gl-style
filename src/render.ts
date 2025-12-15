import {validate as validateStyle} from '@mapbox/mapbox-gl-style-spec';
import {reconciler} from './reconciler.js';

import type {ReactElement} from 'react';
import type {StyleSpecification, SourcesSpecification, SourceSpecification, LayerSpecification, TerrainSpecification, FogSpecification, TransitionSpecification, ProjectionSpecification, LightsSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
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

    if (!styleNode || styleNode.type !== 'style') {
        throw new Error('Root element must be a <Style> component');
    }

    if (rest.length > 0) {
        throw new Error('Only one root <Style> component allowed, got ' + container.children.length);
    }

    const sources: SourcesSpecification = {};
    const layers: LayerSpecification[] = [];
    let terrain: TerrainSpecification | undefined;
    let fog: FogSpecification | undefined;
    let transition: TransitionSpecification | undefined;
    let projection: ProjectionSpecification | undefined;
    let lights: LightsSpecification[] | undefined;

    for (const child of styleNode.children) {
        if (child.type === 'source') {
            const {id, ...rest} = child.props as {id: string} & SourceSpecification;
            sources[id] = rest;
        }
        else if (child.type === 'layer') {
            layers.push(child.props as LayerSpecification);
        }
        else if (child.type === 'terrain') {
            if (terrain !== undefined) {
                throw new Error('Only one <Terrain> component allowed');
            }
            terrain = child.props as TerrainSpecification;
        }
        else if (child.type === 'fog') {
            if (fog !== undefined) {
                throw new Error('Only one <Fog> component allowed');
            }
            fog = child.props as FogSpecification;
        }
        else if (child.type === 'transition') {
            if (transition !== undefined) {
                throw new Error('Only one <Transition> component allowed');
            }
            transition = child.props as TransitionSpecification;
        }
        else if (child.type === 'projection') {
            if (projection !== undefined) {
                throw new Error('Only one <Projection> component allowed');
            }
            projection = child.props as ProjectionSpecification;
        }
        else if (child.type === 'lights') {
            lights = child.children.map(lightNode => lightNode.props as LightsSpecification);
        }
    }

    const style: StyleSpecification = {
        ...styleNode.props as StyleSpecification,
        sources,
        layers,
        ...(terrain !== undefined && {terrain}),
        ...(fog !== undefined && {fog}),
        ...(transition !== undefined && {transition}),
        ...(projection !== undefined && {projection}),
        ...(lights !== undefined && {lights})
    };

    const errors = validateStyle(style);
    if (errors.length > 0) {
        const messages = errors.map(e => `  ${e.message}`).join('\n');
        throw new Error(`Style validation failed with ${errors.length} error(s):\n${messages}`);
    }

    return style;
}
