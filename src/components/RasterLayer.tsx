import React from 'react';
import {Layer} from './Layer.js';
import type {RasterLayerSpecification} from '@mapbox/mapbox-gl-style-spec';
import type {Prettify} from '../types.js';

export type RasterLayerProps = Prettify<Omit<RasterLayerSpecification, 'type'>>;

export function RasterLayer(props: RasterLayerProps): React.ReactElement {
    return <Layer {...props} type="raster" />;
}
