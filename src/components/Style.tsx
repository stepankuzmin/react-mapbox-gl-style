import React, {type ReactNode} from 'react';
import {SchemaContext, type SchemaSpecification} from './Schema.js';

export type StyleProps = {
    version?: number;
    schema?: SchemaSpecification;
    children?: ReactNode;
};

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
