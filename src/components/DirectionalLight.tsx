import React from 'react';
import type {DirectionalLightSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../prettify.js';

export type DirectionalLightProps = Prettify<Omit<DirectionalLightSpecification, 'type'>>;

export function DirectionalLight(props: DirectionalLightProps): React.ReactElement {
    return React.createElement('directional-light', {...props, type: 'directional'});
}
