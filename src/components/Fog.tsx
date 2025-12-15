import React from 'react';
import type {FogSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';

export type FogProps = FogSpecification;

export function Fog(props: FogProps): React.ReactElement {
    return React.createElement<FogProps>('fog', props);
}
