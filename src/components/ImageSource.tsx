import React from 'react';
import {Source} from './Source.js';
import type {ImageSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify, RemoveIndexSignature} from '../types.js';

export type ImageSourceProps = Prettify<{id: string} & Omit<RemoveIndexSignature<ImageSourceSpecification>, 'type'>>;

export function ImageSource(props: ImageSourceProps): React.ReactElement {
    const {id, ...rest} = props;
    return <Source id={id} type="image" {...rest} />;
}
