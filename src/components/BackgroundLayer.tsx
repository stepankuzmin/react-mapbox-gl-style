import React from 'react';
import {Layer} from './Layer.js';
import type {BackgroundLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type BackgroundLayerProps = Prettify<Omit<BackgroundLayerSpecification, 'type'>>;

export function BackgroundLayer(props: BackgroundLayerProps): React.ReactElement {
    return <Layer {...props} type="background" />;
}
