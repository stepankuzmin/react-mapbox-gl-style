import React from 'react';
import type {ProjectionSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';

export type ProjectionProps = ProjectionSpecification;

export function Projection(props: ProjectionProps): React.ReactElement {
    return React.createElement<ProjectionProps>('projection', props);
}
