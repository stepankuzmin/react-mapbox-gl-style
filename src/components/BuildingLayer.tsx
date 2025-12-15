import React from 'react';
import {Layer} from './Layer.js';
import type {BuildingLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type BuildingLayerProps = Prettify<Omit<BuildingLayerSpecification, 'type'>>;

export function BuildingLayer(props: BuildingLayerProps): React.ReactElement {
    return <Layer {...props} type="building" />;
}
