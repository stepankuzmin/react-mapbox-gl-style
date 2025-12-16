import {createContext, useContext} from 'react';
import type {SchemaSpecification, OptionSpecification} from '@mapbox/mapbox-gl-style-spec/types.ts';

export type {SchemaSpecification, OptionSpecification};

export type ConfigExpression = ['config', string];

// Shared context for all schemas - Style component sets up the Provider
export const SchemaContext = createContext<SchemaSpecification | undefined>(undefined);

/**
 * Access the raw schema object from context.
 * Must be used within a Style component that has a schema prop.
 */
export function useSchema(): SchemaSpecification {
    const context = useContext(SchemaContext);
    if (context === undefined) {
        throw new Error('useSchema must be used within a <Style schema={...}> component');
    }
    return context;
}

/**
 * Creates a typed schema and useConfig hook.
 *
 * @example
 * ```tsx
 * const {schema, useConfig} = createSchema({
 *     primaryColor: {default: '#ff0000', type: 'color'},
 *     showLabels: {default: true, type: 'boolean'},
 * } as const);
 *
 * function ThemedLayer() {
 *     const color = useConfig('primaryColor'); // Typed! Autocomplete works.
 *     return <Layer paint={{'background-color': color}} />;
 * }
 *
 * render(
 *     <Style schema={schema}>
 *         <ThemedLayer />
 *     </Style>
 * );
 * ```
 */
export function createSchema<T extends SchemaSpecification>(schema: T) {
    const useConfig = <K extends keyof T>(name: K): ConfigExpression => {
        const ctx = useContext(SchemaContext);
        if (ctx === undefined) {
            throw new Error('useConfig must be used within a <Style schema={...}> component');
        }
        if (!(name in ctx)) {
            throw new Error(
                `Config option "${String(name)}" is not defined in schema. `
                + `Available options: ${Object.keys(ctx).join(', ') || '(none)'}`
            );
        }
        return ['config', String(name)];
    };

    return {schema, useConfig} as const;
}
