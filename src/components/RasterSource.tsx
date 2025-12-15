import React from 'react';
import {Source} from './Source.js';
import type {RasterSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify, RemoveIndexSignature} from '../types.js';

export type RasterSourceProps = Prettify<{id: string} & Omit<RemoveIndexSignature<RasterSourceSpecification>, 'type'>>;

export function RasterSource(props: RasterSourceProps): React.ReactElement {
    const {id, ...rest} = props;
    return <Source id={id} type="raster" {...rest} />;
}
