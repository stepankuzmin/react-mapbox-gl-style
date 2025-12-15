import React from 'react';
import type {FlatLightSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';

export type FlatLightProps = Omit<FlatLightSpecification, 'type'>;

export function FlatLight(props: FlatLightProps): React.ReactElement {
    return React.createElement('flat-light', {...props, type: 'flat'});
}
