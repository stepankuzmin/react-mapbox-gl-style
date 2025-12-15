import React from 'react';
import {Source, type SourceProps} from './Source.js';
import type {RasterDEMSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../prettify.js';

export type RasterDemSourceProps = Prettify<{id: string} & Omit<RasterDEMSourceSpecification, 'type'>>;

export function RasterDemSource(props: RasterDemSourceProps): React.ReactElement {
    return <Source {...{...props, type: 'raster-dem'} as SourceProps} />;
}
