import React from 'react';
import {Layer} from './Layer.js';
import type {SymbolLayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

export type SymbolLayerProps = Prettify<Omit<SymbolLayerSpecification, 'type'>>;

export function SymbolLayer(props: SymbolLayerProps): React.ReactElement {
    return <Layer {...props} type="symbol" />;
}
