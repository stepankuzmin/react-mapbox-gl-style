import React from 'react';
import type {LayerSpecification} from '@mapbox/mapbox-gl-style-spec';

export type LayerProps = LayerSpecification;

export function Layer(props: LayerProps) {
    return React.createElement('layer', props as any);
}
