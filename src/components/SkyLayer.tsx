import React from 'react';
import {Layer} from './Layer.js';
import type {SkyLayerSpecification} from '@mapbox/mapbox-gl-style-spec';
import type {Prettify} from '../types.js';

export type SkyLayerProps = Prettify<Omit<SkyLayerSpecification, 'type'>>;

export function SkyLayer(props: SkyLayerProps): React.ReactElement {
    return <Layer {...props} type="sky" />;
}
