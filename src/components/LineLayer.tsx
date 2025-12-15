import React from 'react';
import {Layer} from './Layer.js';
import type {LineLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type LineLayerProps = Prettify<Omit<LineLayerSpecification, 'type'>>;

export function LineLayer(props: LineLayerProps): React.ReactElement {
    return <Layer {...props} type="line" />;
}
