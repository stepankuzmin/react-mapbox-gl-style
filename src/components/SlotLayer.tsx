import React from 'react';
import {Layer} from './Layer.js';
import type {SlotLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type SlotLayerProps = Prettify<Omit<SlotLayerSpecification, 'type'>>;

export function SlotLayer(props: SlotLayerProps): React.ReactElement {
    return <Layer {...props} type="slot" />;
}
