import React from 'react';
import type {DirectionalLightSpecification} from '@mapbox/mapbox-gl-style-spec';
import type {Prettify} from '../types.js';

export type DirectionalLightProps = Prettify<Omit<DirectionalLightSpecification, 'type'>>;

export function DirectionalLight(props: DirectionalLightProps): React.ReactElement {
    return React.createElement('directional-light', {...props, type: 'directional'});
}
