import React from 'react';
import {Layer} from './Layer.js';
import type {FillLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type FillLayerProps = Prettify<Omit<FillLayerSpecification, 'type'>>;

export function FillLayer(props: FillLayerProps): React.ReactElement {
    return <Layer {...props} type="fill" />;
}
