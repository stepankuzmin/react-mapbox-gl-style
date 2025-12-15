import React from 'react';
import type {AmbientLightSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../prettify.js';

export type AmbientLightProps = Prettify<Omit<AmbientLightSpecification, 'type'>>;

export function AmbientLight(props: AmbientLightProps): React.ReactElement {
    return React.createElement('ambient-light', {...props, type: 'ambient'});
}
