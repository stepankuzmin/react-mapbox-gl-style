import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {createContext, useContext} from 'react';
import {render} from './render.js';
import {Style} from './components/Style.js';
import {Source} from './components/Source.js';
import {Layer} from './components/Layer.js';
import {createSchema} from './components/Schema.js';

describe('Integration tests', () => {
    describe('React Context integration', () => {
        it('should work with Schema Context', () => {
            const {schema, useConfig} = createSchema({
                showLabels: {default: ['literal', true], type: 'boolean'},
                primaryColor: {default: ['literal', '#ff0000'], type: 'color'}
            } as const);

            function ThemedLayer() {
                const primaryColor = useConfig('primaryColor');
                return <Layer id="themed" type="background" paint={{'background-color': primaryColor}} />;
            }

            const json = render(
                <Style schema={schema}>
                    <ThemedLayer />
                </Style>
            );

            assert.deepEqual(json.layers, [
                {id: 'themed', type: 'background', paint: {'background-color': ['config', 'primaryColor']}}
            ]);
        });

        it('should work with React Context', () => {
            const ThemeContext = createContext({color: '#default'});

            function ThemedLayer() {
                const theme = useContext(ThemeContext);
                return <Layer id="themed" type="background" paint={{'background-color': theme.color}} />;
            }

            const json = render(
                <ThemeContext.Provider value={{color: '#ff0000'}}>
                    <Style>
                        <ThemedLayer />
                    </Style>
                </ThemeContext.Provider>
            );

            assert.deepEqual(json.layers, [
                {id: 'themed', type: 'background', paint: {'background-color': '#ff0000'}}
            ]);
        });

        it('should support nested context providers', () => {
            const ColorContext = createContext('#000');
            const OpacityContext = createContext(1);

            function StyledLayer() {
                const color = useContext(ColorContext);
                const opacity = useContext(OpacityContext);
                return <Layer id="styled" type="background" paint={{'background-color': color, 'background-opacity': opacity}} />;
            }

            const json = render(
                <ColorContext.Provider value="#ffffff">
                    <OpacityContext.Provider value={0.5}>
                        <Style>
                            <StyledLayer />
                        </Style>
                    </OpacityContext.Provider>
                </ColorContext.Provider>
            );

            assert.deepEqual(json.layers, [
                {id: 'styled', type: 'background', paint: {'background-color': '#ffffff', 'background-opacity': 0.5}}
            ]);
        });
    });

    describe('Conditional rendering', () => {
        it('should support conditional layer rendering', () => {
            function ConditionalLayers({showWater}: {showWater: boolean}) {
                return (
                    <Style>
                        <Source id="water-source" type="vector" url="mapbox://water" />
                        <Layer id="background" type="background" paint={{'background-color': '#000'}} />
                        {showWater && <Layer id="water" type="fill" source="water-source" source-layer="water" paint={{'fill-color': '#00f'}} />}
                    </Style>
                );
            }

            const withWater = render(<ConditionalLayers showWater={true} />);
            assert.deepEqual(withWater.layers, [
                {id: 'background', type: 'background', paint: {'background-color': '#000'}},
                {'id': 'water', 'type': 'fill', 'source': 'water-source', 'source-layer': 'water', 'paint': {'fill-color': '#00f'}}
            ]);

            const withoutWater = render(<ConditionalLayers showWater={false} />);
            assert.deepEqual(withoutWater.layers, [
                {id: 'background', type: 'background', paint: {'background-color': '#000'}}
            ]);
        });

        it('should handle null children', () => {
            const json = render(
                <Style>
                    {null}
                    <Layer id="test" type="background" paint={{'background-color': '#fff'}} />
                    {undefined}
                </Style>
            );

            assert.deepEqual(json.layers, [
                {id: 'test', type: 'background', paint: {'background-color': '#fff'}}
            ]);
        });
    });

    describe('Component composition', () => {
        it('should support custom component wrappers', () => {
            function BackgroundLayer({color}: {color: string}) {
                return <Layer id="bg" type="background" paint={{'background-color': color}} />;
            }

            function WaterLayer({color, source}: {color: string; source: string}) {
                return <Layer id="water" type="fill" source={source} source-layer="water" paint={{'fill-color': color}} />;
            }

            const json = render(
                <Style>
                    <Source id="streets" type="vector" url="mapbox://streets" />
                    <BackgroundLayer color="#f0f0f0" />
                    <WaterLayer color="#a0cfdf" source="streets" />
                </Style>
            );

            assert.deepEqual(json.layers, [
                {id: 'bg', type: 'background', paint: {'background-color': '#f0f0f0'}},
                {'id': 'water', 'type': 'fill', 'source': 'streets', 'source-layer': 'water', 'paint': {'fill-color': '#a0cfdf'}}
            ]);
        });

        it('should support mapping over data', () => {
            const colors = ['#ff0000', '#00ff00', '#0000ff'];

            const json = render(
                <Style>
                    {colors.map((color, i) => (
                        <Layer
                            key={i}
                            id={`layer-${i}`}
                            type="background"
                            paint={{'background-color': color}}
                        />
                    ))}
                </Style>
            );

            assert.deepEqual(json.layers, [
                {id: 'layer-0', type: 'background', paint: {'background-color': '#ff0000'}},
                {id: 'layer-1', type: 'background', paint: {'background-color': '#00ff00'}},
                {id: 'layer-2', type: 'background', paint: {'background-color': '#0000ff'}}
            ]);
        });
    });

    describe('Nested styles with schemas', () => {
        it('should scope schema context to each Style subtree', () => {
            // Outer schema with 'color' option
            const {schema: outerSchema, useConfig: useOuterConfig} = createSchema({
                color: {default: ['literal', '#outer'], type: 'color'}
            } as const);

            // Inner schema with 'size' option
            const {schema: innerSchema, useConfig: useInnerConfig} = createSchema({
                size: {default: ['literal', 10], type: 'number'}
            } as const);

            function OuterLayer() {
                const color = useOuterConfig('color');
                return <Layer id="outer" type="background" paint={{'background-color': color}} />;
            }

            function InnerLayer() {
                const size = useInnerConfig('size');
                return <Layer id="inner" type="circle" source="points" paint={{'circle-radius': size}} />;
            }

            // Render outer style - inner style is a separate render call (realistic scenario)
            const outerJson = render(
                <Style schema={outerSchema}>
                    <OuterLayer />
                </Style>
            );

            const innerJson = render(
                <Style schema={innerSchema}>
                    <Source id="points" type="geojson" data={{type: 'FeatureCollection', features: []}} />
                    <InnerLayer />
                </Style>
            );

            // Each style has its own schema
            assert.deepEqual(outerJson.schema, {color: {default: ['literal', '#outer'], type: 'color'}});
            assert.deepEqual(innerJson.schema, {size: {default: ['literal', 10], type: 'number'}});

            // Each layer uses correct config
            assert.deepEqual(outerJson.layers[0]?.paint, {'background-color': ['config', 'color']});
            assert.deepEqual(innerJson.layers[0]?.paint, {'circle-radius': ['config', 'size']});
        });

        it('should allow Style without schema alongside Style with schema', () => {
            const {schema, useConfig} = createSchema({
                color: {default: ['literal', '#themed'], type: 'color'}
            } as const);

            function ThemedLayer() {
                const color = useConfig('color');
                return <Layer id="themed" type="background" paint={{'background-color': color}} />;
            }

            // Style with schema
            const themedJson = render(
                <Style schema={schema}>
                    <ThemedLayer />
                </Style>
            );

            // Style without schema
            const plainJson = render(
                <Style>
                    <Layer id="plain" type="background" paint={{'background-color': '#ffffff'}} />
                </Style>
            );

            assert.ok(themedJson.schema);
            assert.equal('schema' in plainJson, false);
        });

        it('should isolate schema context between independent Style renders', () => {
            const {schema: schemaA, useConfig: useConfigA} = createSchema({
                optionA: {default: ['literal', 'valueA'], type: 'string'}
            } as const);

            const {schema: schemaB, useConfig: useConfigB} = createSchema({
                optionB: {default: ['literal', 'valueB'], type: 'string'}
            } as const);

            function LayerA() {
                const val = useConfigA('optionA');
                return <Layer id="layerA" type="background" paint={{'background-color': val}} />;
            }

            function LayerB() {
                const val = useConfigB('optionB');
                return <Layer id="layerB" type="background" paint={{'background-color': val}} />;
            }

            // Render both styles independently
            const jsonA = render(
                <Style schema={schemaA}>
                    <LayerA />
                </Style>
            );

            const jsonB = render(
                <Style schema={schemaB}>
                    <LayerB />
                </Style>
            );

            // Each reads from correct schema
            assert.deepEqual(jsonA.layers[0]?.paint, {'background-color': ['config', 'optionA']});
            assert.deepEqual(jsonB.layers[0]?.paint, {'background-color': ['config', 'optionB']});
        });
    });

    describe('Complete realistic example', () => {
        it('should produce valid Mapbox GL style from realistic example', () => {
            const ThemeContext = createContext({water: '#a0cfdf', background: '#f8f4f0'});

            function BackgroundLayer() {
                const theme = useContext(ThemeContext);
                return <Layer id="background" type="background" paint={{'background-color': theme.background}} />;
            }

            function WaterLayer({visible}: {visible: boolean}) {
                const theme = useContext(ThemeContext);
                if (!visible) return null;
                return <Layer id="water" type="fill" source="mapbox-streets" source-layer="water" paint={{'fill-color': theme.water}} />;
            }

            const darkTheme = {water: '#1a365d', background: '#1a202c'};

            const json = render(
                <ThemeContext.Provider value={darkTheme}>
                    <Style>
                        <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                        <BackgroundLayer />
                        <WaterLayer visible={true} />
                    </Style>
                </ThemeContext.Provider>
            );

            assert.deepEqual(json, {
                version: 8,
                sources: {
                    'mapbox-streets': {type: 'vector', url: 'mapbox://mapbox.mapbox-streets-v8'}
                },
                layers: [
                    {id: 'background', type: 'background', paint: {'background-color': '#1a202c'}},
                    {'id': 'water', 'type': 'fill', 'source': 'mapbox-streets', 'source-layer': 'water', 'paint': {'fill-color': '#1a365d'}}
                ]
            });
        });
    });
});
