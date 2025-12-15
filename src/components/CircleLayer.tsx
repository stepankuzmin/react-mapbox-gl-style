import React from 'react';
import {Layer} from './Layer.js';
import type {CircleLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type CircleLayerProps = Prettify<Omit<CircleLayerSpecification, 'type'>>;

export function CircleLayer(props: CircleLayerProps): React.ReactElement {
    return <Layer {...props} type="circle" />;
}
