import React from 'react';
import type {TransitionSpecification} from '@mapbox/mapbox-gl-style-spec';

export type TransitionProps = TransitionSpecification;

export function Transition(props: TransitionProps): React.ReactElement {
    return React.createElement<TransitionProps>('transition', props);
}
