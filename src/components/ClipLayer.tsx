import React from 'react';
import {Layer} from './Layer.js';
import type {ClipLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type ClipLayerProps = Prettify<Omit<ClipLayerSpecification, 'type'>>;

export function ClipLayer(props: ClipLayerProps): React.ReactElement {
    return <Layer {...props} type="clip" />;
}
