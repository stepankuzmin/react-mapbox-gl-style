#!/usr/bin/env npx tsx

import fs from 'fs';
import path from 'path';
import type {StyleSpecification, LayerSpecification} from '@mapbox/mapbox-gl-style-spec';

interface LayerGroup {
    group: string | null;
    layers: LayerSpecification[];
}

type JsonValue = string | number | boolean | null | JsonValue[] | {[key: string]: JsonValue};

const stylePath = process.argv[2];
if (!stylePath) {
    console.error('Usage: npx tsx componentize.ts <path-to-style.json>');
    process.exit(1);
}

// Extract component name from filename (e.g., "standard.json" -> "Standard")
const basename = path.basename(stylePath, path.extname(stylePath));
const componentName = basename.charAt(0).toUpperCase() + basename.slice(1);

const style = JSON.parse(fs.readFileSync(stylePath, 'utf8')) as StyleSpecification;

// Helper to quote a string with single quotes
function singleQuote(str: string): string {
    return `'${str.replace(/\\/g, '\\\\').replace(/'/g, '\\\'')}'`;
}

// Helper to serialize a value with arrays inlined
function serializeValue(value: JsonValue, indent = 0): string {
    if (value === null) return 'null';
    if (typeof value === 'boolean' || typeof value === 'number') return String(value);
    if (typeof value === 'string') return singleQuote(value);
    if (Array.isArray(value)) {
        // Add spaces after commas, but not inside strings
        const json = JSON.stringify(value);
        let result = '';
        let inString = false;
        for (let i = 0; i < json.length; i++) {
            const char = json[i];
            if (char === '"' && json[i - 1] !== '\\') {
                inString = !inString;
                result += '\'';
            }
            else {
                result += char;
            }
            if (char === ',' && !inString) result += ' ';
        }
        return result;
    }

    // Object: format with newlines
    const entries = Object.entries(value);
    if (entries.length === 0) return '{}';

    const innerIndent = ' '.repeat(indent + 4);
    const closingIndent = ' '.repeat(indent);
    const lines = entries.map(([k, v]) => {
        const serializedValue = serializeValue(v, indent + 4);
        return `${innerIndent}${singleQuote(k)}: ${serializedValue}`;
    });
    return `{\n${lines.join(',\n')}\n${closingIndent}}`;
}

// Helper to format props as explicit JSX attributes
function formatProps(obj: Record<string, unknown>, propsIndent: number): string[] {
    const props: string[] = [];
    for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'string') {
            props.push(`${key}='${value.replace(/'/g, '\\\'')}'`);
        }
        else {
            props.push(`${key}={${serializeValue(value as JsonValue, propsIndent)}}`);
        }
    }
    return props;
}

// Helper to create a component string with explicit props
function createComponent(name: string, obj: Record<string, unknown>, indent: number): string {
    const indentStr = ' '.repeat(indent);
    const propsIndentNum = indent + 4;
    const props = formatProps(obj, propsIndentNum);

    if (props.length === 0) {
        return `${indentStr}<${name} />`;
    }

    const firstProp = props[0];
    if (props.length === 1 && firstProp && firstProp.length < 60) {
        return `${indentStr}<${name} ${firstProp} />`;
    }

    const propsIndent = ' '.repeat(propsIndentNum);
    return `${indentStr}<${name}\n${propsIndent}${props.join('\n' + propsIndent)}\n${indentStr}/>`;
}

// Extract ["config", "name"] patterns and replace with variable references
function extractAndReplaceConfigs(str: string): {configs: Set<string>; replaced: string} {
    const pattern = /\["config", "([^"]+)"\]/g;
    const configs = new Set<string>();
    let match;
    while ((match = pattern.exec(str)) !== null) {
        const configName = match[1];
        if (configName) configs.add(configName);
    }
    const replaced = str.replace(pattern, (_, name: string) => name);
    return {configs, replaced};
}

// Generate useConfig declarations for a set of config names
function generateUseConfigDecls(configs: Set<string>): string {
    return Array.from(configs)
        .sort()
        .map(name => `    const ${name} = useConfig('${name}');`)
        .join('\n');
}

// Convert group name to valid component name
function toComponentName(groupName: string): string {
    let name = groupName
        .split(/[\s&,]+/)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join('');
    // Prefix with "Layers" if name starts with non-letter (e.g., "3dModels" -> "Layers3DModels")
    if (/^[^a-zA-Z]/.test(name)) {
        name = 'Layers' + name.charAt(0).toUpperCase() + name.slice(1);
    }
    return name;
}

// Collect which components we need to import
const imports = new Set<string>(['Style']);

// Build JSX parts in separate arrays for ordering
const styleParts: string[] = []; // Projection, Fog, Terrain, Lights, Transition
const sourceParts: string[] = []; // Sources
const layerParts: string[] = []; // Layers and compound Layer components

// Group consecutive layers by mapbox:group
const layerGroups: LayerGroup[] = [];
if (style.layers) {
    imports.add('Layer');
    let currentGroup: string | null = null;
    let currentLayers: LayerSpecification[] = [];

    for (const layer of style.layers) {
        const metadata = layer.metadata as Record<string, unknown> | undefined;
        const group = (metadata && metadata['mapbox:group'] as string) || null;
        if (group !== currentGroup) {
            if (currentLayers && currentLayers.length > 0) {
                layerGroups.push({group: currentGroup, layers: currentLayers});
            }
            currentGroup = group;
            currentLayers = [];
        }
        currentLayers.push(layer);
    }
    if (currentLayers && currentLayers.length > 0) {
        layerGroups.push({group: currentGroup, layers: currentLayers});
    }
}

// Track group name occurrences for suffixes
const groupNameCounts: Record<string, number> = {};
const groupComponents: string[] = [];

// Helper to create layer component (handles SlotLayer specially)
function createLayerComponent(layer: Record<string, unknown>, indent: number): string {
    if (layer.type === 'slot') {
        imports.add('SlotLayer');
        const {type: _type, ...rest} = layer;
        return createComponent('SlotLayer', rest, indent);
    }
    return createComponent('Layer', layer, indent);
}

for (const {group, layers} of layerGroups) {
    if (group !== null) {
        const baseName = toComponentName(group);
        groupNameCounts[baseName] = (groupNameCounts[baseName] || 0) + 1;
        const suffix = groupNameCounts[baseName] > 1 ? groupNameCounts[baseName] : '';
        const groupCompName = baseName + suffix;

        // Create component definition
        let layerJsx = layers.map(layer => createLayerComponent(layer as Record<string, unknown>, 8)).join('\n');

        // Extract and replace config expressions
        const {configs, replaced} = extractAndReplaceConfigs(layerJsx);
        layerJsx = replaced;

        const useConfigDecls = configs.size > 0 ? generateUseConfigDecls(configs) + '\n' : '';

        groupComponents.push(`function ${groupCompName}() {
${useConfigDecls}    return (
        <>
${layerJsx}
        </>
    );
}`);

        // Add reference in layerParts
        layerParts.push(`            <${groupCompName} />`);
    }
    else {
        // Ungrouped layers stay inline
        for (const layer of layers) {
            layerParts.push(createLayerComponent(layer as Record<string, unknown>, 12));
        }
    }
}

// Root components (extracted style-level properties)
const rootComponents: string[] = [];

// Helper to create a Root component with config extraction
function createRootComponent(name: string, importName: string, jsx: string): void {
    imports.add(importName);
    const {configs, replaced} = extractAndReplaceConfigs(jsx);
    const useConfigDecls = configs.size > 0 ? generateUseConfigDecls(configs) + '\n' : '';

    rootComponents.push(`function Root${name}() {
${useConfigDecls}    return (
${replaced}
    );
}`);
    styleParts.push(`            <Root${name} />`);
}

// Fog
if (style.fog) {
    createRootComponent('Fog', 'Fog', createComponent('Fog', style.fog, 8));
}

// Terrain
if (style.terrain) {
    createRootComponent('Terrain', 'Terrain', createComponent('Terrain', style.terrain, 8));
}

// Lights
if (style.lights && style.lights.length > 0) {
    imports.add('Lights');
    const lightComponentTypes: Record<string, string> = {
        ambient: 'AmbientLight',
        directional: 'DirectionalLight',
        flat: 'FlatLight'
    };

    const lightParts: string[] = [];
    for (const light of style.lights) {
        const LightComponent = lightComponentTypes[light.type];
        if (LightComponent) {
            imports.add(LightComponent);
            const {type: _type, ...rest} = light;
            lightParts.push(createComponent(LightComponent, rest, 12));
        }
    }

    const lightsJsx = `        <Lights>\n${lightParts.join('\n')}\n        </Lights>`;
    createRootComponent('Lights', 'Lights', lightsJsx);
}

// Sources
if (style.sources) {
    imports.add('Source');
    for (const [id, source] of Object.entries(style.sources)) {
        sourceParts.push(createComponent('Source', {id, ...source}, 12));
    }
}

// Build Style props (direct properties on <Style> component)
const stylePropsKeys = ['version', 'name', 'metadata', 'center', 'zoom', 'bearing', 'pitch', 'sprite', 'glyphs', 'transition', 'projection'];
const styleProps: string[] = [];

for (const key of stylePropsKeys) {
    const value = style[key as keyof StyleSpecification];
    if (value !== undefined) {
        if (typeof value === 'string') {
            styleProps.push(`${key}='${value.replace(/'/g, '\\\'')}'`);
        }
        else {
            styleProps.push(`${key}={${serializeValue(value as JsonValue, 12)}}`);
        }
    }
}

if (style.schema) {
    imports.add('createSchema');
    styleProps.push(`schema={schema}`);
}

// Combine all extracted components: root components first, then layer groups
const allComponents = [...rootComponents, ...groupComponents];

const componentsStr = allComponents.length > 0
    ? '\n' + allComponents.join('\n\n') + '\n'
    : '';

// Process ungrouped layers in layerParts for configs (in main component)
const mainConfigs = new Set<string>();
const processedLayerParts = layerParts.map((part) => {
    // Skip component references like <GroupName />
    if (part.includes(' />') && !part.includes('={')) {
        return part;
    }
    const {configs, replaced} = extractAndReplaceConfigs(part);
    configs.forEach(c => mainConfigs.add(c));
    return replaced;
});

const mainUseConfigDecls = mainConfigs.size > 0 ? generateUseConfigDecls(mainConfigs) + '\n' : '';

// Check if useConfig is needed anywhere (in components or main function)
const needsUseConfig = componentsStr.includes('useConfig(') || mainConfigs.size > 0;

// Generate output
const importList = Array.from(imports).sort().join(', ');
const schemaDecl = style.schema
    ? `\nconst {schema${needsUseConfig ? ', useConfig' : ''}} = createSchema(${serializeValue(style.schema as JsonValue, 0)});\n`
    : '';

// Combine all parts in order: root components, sources, layers
const allParts = [...styleParts, ...sourceParts, ...processedLayerParts];

// Format Style opening tag (multiline if many props)
let styleOpenTag: string;
if (styleProps.length <= 2 && styleProps.join(' ').length < 60) {
    styleOpenTag = `<Style ${styleProps.join(' ')}>`;
}
else {
    styleOpenTag = `<Style\n            ${styleProps.join('\n            ')}\n        >`;
}

const output = `import {${importList}} from 'mapbox-gl-styles-react';
${schemaDecl}${componentsStr}
export function ${componentName}() {
${mainUseConfigDecls}    return (
        ${styleOpenTag}
${allParts.join('\n')}
        </Style>
    );
}
`;

console.log(output);
