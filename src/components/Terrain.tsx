import React from 'react';
import type {TerrainSpecification} from '@mapbox/mapbox-gl-style-spec';

export type TerrainProps = TerrainSpecification;

export function Terrain(props: TerrainProps): React.ReactElement {
    return React.createElement<TerrainProps>('terrain', props);
}
