import React from 'react';
import {Source} from './Source.js';
import type {VideoSourceSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify, RemoveIndexSignature} from '../types.js';

export type VideoSourceProps = Prettify<{id: string} & Omit<RemoveIndexSignature<VideoSourceSpecification>, 'type'>>;

export function VideoSource(props: VideoSourceProps): React.ReactElement {
    const {id, ...rest} = props;
    return <Source id={id} type="video" {...rest} />;
}
