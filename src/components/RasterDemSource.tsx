import React from 'react';
import {Source} from './Source.js';
import type {RasterDEMSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify, RemoveIndexSignature} from '../types.js';

export type RasterDemSourceProps = Prettify<{id: string} & Omit<RemoveIndexSignature<RasterDEMSourceSpecification>, 'type'>>;

export function RasterDemSource(props: RasterDemSourceProps): React.ReactElement {
    const {id, ...rest} = props;
    return <Source id={id} type="raster-dem" {...rest} />;
}
