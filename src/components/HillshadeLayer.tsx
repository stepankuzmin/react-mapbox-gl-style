import React from 'react';
import {Layer} from './Layer.js';
import type {HillshadeLayerSpecification} from '@mapbox/mapbox-gl-style-spec';
import type {Prettify} from '../types.js';

export type HillshadeLayerProps = Prettify<Omit<HillshadeLayerSpecification, 'type'>>;

export function HillshadeLayer(props: HillshadeLayerProps): React.ReactElement {
    return <Layer {...props} type="hillshade" />;
}
