import React from 'react';
import {Source, type SourceProps} from './Source.js';
import type {VectorSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../prettify.js';

export type VectorSourceProps = Prettify<{id: string} & Omit<VectorSourceSpecification, 'type'>>;

export function VectorSource(props: VectorSourceProps): React.ReactElement {
    return <Source {...{...props, type: 'vector'} as SourceProps} />;
}
