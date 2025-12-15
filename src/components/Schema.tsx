import React, {createContext, useContext, type ReactNode} from 'react';
import type {SchemaSpecification, OptionSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';

export type {SchemaSpecification, OptionSpecification};

export type ConfigExpression = ['config', string];

type SchemaContextValue = Record<string, unknown>;

const SchemaContext = createContext<SchemaContextValue | undefined>(undefined);

export type SchemaProps = {
    children?: ReactNode;
    [key: string]: OptionSpecification | ReactNode | undefined;
};

export function Schema(props: SchemaProps): React.ReactElement {
    const {children, ...options} = props;
    return (
        <SchemaContext.Provider value={options}>
            {React.createElement('schema', options, children)}
        </SchemaContext.Provider>
    );
}

export function useSchema(): SchemaContextValue {
    const context = useContext(SchemaContext);
    if (context === undefined) {
        throw new Error('useSchema must be used within a <Schema> component');
    }
    return context;
}

export function useConfig(name: string): ConfigExpression {
    const options = useSchema();
    if (!(name in options)) {
        throw new Error(`Config option "${name}" is not defined in schema. Available options: ${Object.keys(options).join(', ') || '(none)'}`);
    }
    return ['config', name];
}

export function createSchema<T extends SchemaSpecification>(schema: T) {
    const Schema = createContext<T>(schema);
    const useSchema = () => useContext(Schema);

    const useConfig = (name: keyof T): ConfigExpression => {
        const options = useSchema();
        if (!(name in options)) {
            throw new Error(`Config option "${String(name)}" is not defined in schema. Available options: ${Object.keys(options).join(', ') || '(none)'}`);
        }

        return ['config', String(name)];
    };

    const Provider = ({children}: {children: React.ReactNode}) => (
        <Schema.Provider value={schema}>
            {children}
        </Schema.Provider>
    );

    return {Schema: Provider, useSchema, useConfig};
}
