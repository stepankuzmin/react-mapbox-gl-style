import React from 'react';
import {Layer} from './Layer.js';
import type {HeatmapLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type HeatmapLayerProps = Prettify<Omit<HeatmapLayerSpecification, 'type'>>;

export function HeatmapLayer(props: HeatmapLayerProps): React.ReactElement {
    return <Layer {...props} type="heatmap" />;
}
