import React from 'react';
import {Source, type SourceProps} from './Source.js';
import type {RasterSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../prettify.js';

export type RasterSourceProps = Prettify<{id: string} & Omit<RasterSourceSpecification, 'type'>>;

export function RasterSource(props: RasterSourceProps): React.ReactElement {
    return <Source {...{...props, type: 'raster'} as SourceProps} />;
}
