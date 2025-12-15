import React from 'react';
import {Source} from './Source.js';
import type {VectorSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify, RemoveIndexSignature} from '../types.js';

export type VectorSourceProps = Prettify<{id: string} & Omit<RemoveIndexSignature<VectorSourceSpecification>, 'type'>>;

export function VectorSource(props: VectorSourceProps): React.ReactElement {
    const {id, ...rest} = props;
    return <Source id={id} type="vector" {...rest} />;
}
