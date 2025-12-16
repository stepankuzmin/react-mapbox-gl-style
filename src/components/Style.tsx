import React, {type ReactNode} from 'react';
import {SchemaContext} from './Schema.js';
import type {StyleSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';
import type {Prettify} from '../types.js';

type StyleSpecificationProperties = 'version' | 'name' | 'metadata' | 'center' | 'zoom' | 'bearing' | 'pitch' | 'schema' | 'sprite' | 'glyphs' | 'transition' | 'projection';

export type StyleProps = Prettify<Partial<Pick<StyleSpecification, StyleSpecificationProperties>> & {children?: ReactNode}>;

export function Style({version = 8, schema, children}: StyleProps): React.ReactElement {
    if (schema == null) {
        return React.createElement('style', {version}, children);
    }

    return (
        <SchemaContext.Provider value={schema}>
            {React.createElement('style', {version, schema}, children)}
        </SchemaContext.Provider>
    );
}
