import React from 'react';
import type {LayerSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';

export type LayerProps = LayerSpecification;

export function Layer(props: LayerProps): React.ReactElement {
    return React.createElement<LayerProps>('layer', props);
}
