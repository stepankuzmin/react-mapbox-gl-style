import React from 'react';
import type {FogSpecification} from '@mapbox/mapbox-gl-style-spec';

export type FogProps = FogSpecification;

export function Fog(props: FogProps): React.ReactElement {
    return React.createElement<FogProps>('fog', props);
}
