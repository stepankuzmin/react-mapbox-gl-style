import React from 'react';
import {Layer} from './Layer.js';
import type {RasterParticleLayerSpecification} from '@mapbox/mapbox-gl-style-spec';
import type {Prettify} from '../types.js';

export type RasterParticleLayerProps = Prettify<Omit<RasterParticleLayerSpecification, 'type'>>;

export function RasterParticleLayer(props: RasterParticleLayerProps): React.ReactElement {
    return <Layer {...props} type="raster-particle" />;
}
