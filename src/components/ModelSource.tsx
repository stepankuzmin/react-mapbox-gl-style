import React from 'react';
import {Source} from './Source.js';
import type {ModelSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify, RemoveIndexSignature} from '../types.js';

export type ModelSourceProps = Prettify<{id: string} & Omit<RemoveIndexSignature<ModelSourceSpecification>, 'type'>>;

export function ModelSource(props: ModelSourceProps): React.ReactElement {
    const {id, ...rest} = props;
    return <Source id={id} type="model" {...rest} />;
}
