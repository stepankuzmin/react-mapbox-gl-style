import React from 'react';
import {Layer} from './Layer.js';
import type {ModelLayerSpecification} from '@mapbox/mapbox-gl-style-spec';
import type {Prettify} from '../types.js';

export type ModelLayerProps = Prettify<Omit<ModelLayerSpecification, 'type'>>;

export function ModelLayer(props: ModelLayerProps): React.ReactElement {
    return <Layer {...props} type="model" />;
}
