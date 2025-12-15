import React from 'react';
import {Layer} from './Layer.js';
import type {FillExtrusionLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type FillExtrusionLayerProps = Prettify<Omit<FillExtrusionLayerSpecification, 'type'>>;

export function FillExtrusionLayer(props: FillExtrusionLayerProps): React.ReactElement {
    return <Layer {...props} type="fill-extrusion" />;
}
