import React from 'react';
import type {SourceSpecification} from '@mapbox/mapbox-gl-style-spec';

export type SourceProps = {id: string} & SourceSpecification;

export function Source(props: SourceProps): React.ReactElement {
    return React.createElement<SourceProps>('source', props);
}
