import React from 'react';
import type {DirectionalLightSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';

export type DirectionalLightProps = Omit<DirectionalLightSpecification, 'type'>;

export function DirectionalLight(props: DirectionalLightProps): React.ReactElement {
    return React.createElement('directional-light', {...props, type: 'directional'});
}
