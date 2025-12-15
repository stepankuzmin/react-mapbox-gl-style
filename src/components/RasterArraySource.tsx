import React from 'react';
import {Source} from './Source.js';
import type {RasterArraySourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify, RemoveIndexSignature} from '../types.js';

export type RasterArraySourceProps = Prettify<{id: string} & Omit<RemoveIndexSignature<RasterArraySourceSpecification>, 'type'>>;

export function RasterArraySource(props: RasterArraySourceProps): React.ReactElement {
    const {id, ...rest} = props;
    return <Source id={id} type="raster-array" {...rest} />;
}
