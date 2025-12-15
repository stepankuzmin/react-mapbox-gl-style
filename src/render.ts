import {validate as validateStyle} from '@mapbox/mapbox-gl-style-spec';
import {reconciler} from './reconciler.js';

import type {ReactElement} from 'react';
import type {StyleSpecification, SourcesSpecification, SourceSpecification, LayerSpecification, TerrainSpecification, FogSpecification, TransitionSpecification, ProjectionSpecification, LightsSpecification, SchemaSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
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
    let schema: SchemaSpecification | undefined;

    function processNode(node: Node): void {
        switch (node.type) {
            case 'source': {
                const {id, ...rest} = node.props as {id: string} & SourceSpecification;
                sources[id] = rest;
                break;
            }
            case 'layer': {
                layers.push(node.props as LayerSpecification);
                break;
            }
            case 'terrain': {
                if (terrain !== undefined) {
                    throw new Error('Only one <Terrain> component allowed');
                }
                terrain = node.props as TerrainSpecification;
                break;
            }
            case 'fog': {
                if (fog !== undefined) {
                    throw new Error('Only one <Fog> component allowed');
                }
                fog = node.props as FogSpecification;
                break;
            }
            case 'transition': {
                if (transition !== undefined) {
                    throw new Error('Only one <Transition> component allowed');
                }
                transition = node.props as TransitionSpecification;
                break;
            }
            case 'projection': {
                if (projection !== undefined) {
                    throw new Error('Only one <Projection> component allowed');
                }
                projection = node.props as ProjectionSpecification;
                break;
            }
            case 'lights': {
                lights = node.children.map(lightNode => lightNode.props as LightsSpecification);
                break;
            }
            case 'schema': {
                if (schema !== undefined) {
                    throw new Error('Only one <Schema> component allowed');
                }
                schema = node.props as SchemaSpecification;
                for (const schemaChild of node.children) {
                    processNode(schemaChild);
                }
                break;
            }
        }
    }

    for (const child of styleNode.children) {
        processNode(child);
    }

    const style: StyleSpecification = {
        ...styleNode.props as StyleSpecification,
        ...(schema !== undefined && {schema}),
        ...(transition !== undefined && {transition}),
        ...(projection !== undefined && {projection}),
        ...(fog !== undefined && {fog}),
        ...(lights !== undefined && {lights}),
        ...(terrain !== undefined && {terrain}),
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
