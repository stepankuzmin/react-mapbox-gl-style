import React from 'react';
import {Source} from './Source.js';
import type {GeoJSONSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify, RemoveIndexSignature} from '../types.js';

export type GeoJSONSourceProps = Prettify<{id: string} & Omit<RemoveIndexSignature<GeoJSONSourceSpecification>, 'type'>>;

export function GeoJSONSource(props: GeoJSONSourceProps): React.ReactElement {
    const {id, ...rest} = props;
    return <Source id={id} type="geojson" {...rest} />;
}
