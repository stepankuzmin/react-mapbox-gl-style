import React from 'react';
import {Source, type SourceProps} from './Source.js';
import type {GeoJSONSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../prettify.js';

export type GeoJSONSourceProps = Prettify<{id: string} & Omit<GeoJSONSourceSpecification, 'type'>>;

export function GeoJSONSource(props: GeoJSONSourceProps): React.ReactElement {
    return <Source {...{...props, type: 'geojson'} as SourceProps} />;
}
