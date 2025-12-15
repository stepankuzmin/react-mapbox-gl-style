import React from 'react';
import type {FlatLightSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../prettify.js';

export type FlatLightProps = Prettify<Omit<FlatLightSpecification, 'type'>>;

export function FlatLight(props: FlatLightProps): React.ReactElement {
    return React.createElement('flat-light', {...props, type: 'flat'});
}
