import React, {type ReactNode} from 'react';
import {SchemaContext, type SchemaSpecification} from './Schema.js';

export interface StyleProps {
    version?: number;
    schema?: SchemaSpecification;
    children?: ReactNode;
}

export function Style({version = 8, schema, children}: StyleProps): React.ReactElement {
    // Build children: if schema provided, prepend a 'schema' element
    const content = schema
        ? [React.createElement('schema', {key: '__schema__', ...schema}), children]
        : children;

    const styleElement = React.createElement('style', {version}, content);

    // Wrap in SchemaContext.Provider if schema is provided
    if (schema) {
        return (
            <SchemaContext.Provider value={schema}>
                {styleElement}
            </SchemaContext.Provider>
        );
    }

    return styleElement;
}
