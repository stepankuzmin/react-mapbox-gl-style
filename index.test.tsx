import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import React, {createContext, useContext} from 'react';
import {render, toStyleJSON, Style, Source, Layer} from './index.js';

describe('React Mapbox GL Styles Reconciler', () => {
    describe('Basic rendering', () => {
        it('should render an empty style', () => {
            const result = render(<Style />);

            assert.notEqual(result, null);
            assert.equal(result?.type, 'style');
            assert.equal(result?.props.version, 8);
            assert.deepEqual(result?.children, []);
        });

        it('should render style with custom version', () => {
            const result = render(<Style version={9} />);

            assert.equal(result?.props.version, 9);
        });

        it('should render style with a source', () => {
            const result = render(
                <Style>
                    <Source id="test-source" type="vector" url="mapbox://test" />
                </Style>
            );

            assert.equal(result?.children.length, 1);
            assert.equal(result?.children[0]?.type, 'source');
            assert.equal(result?.children[0]?.props.id, 'test-source');
            assert.equal(result?.children[0]?.props.type, 'vector');
            assert.equal(result?.children[0]?.props.url, 'mapbox://test');
        });

        it('should render style with a layer', () => {
            const result = render(
                <Style>
                    <Layer
                        id="background"
                        type="background"
                        paint={{'background-color': '#000000'}}
                    />
                </Style>
            );

            assert.equal(result?.children.length, 1);
            assert.equal(result?.children[0]?.type, 'layer');
            assert.equal(result?.children[0]?.props.id, 'background');
            assert.equal(result?.children[0]?.props.type, 'background');
            assert.deepEqual(result?.children[0]?.props.paint, {'background-color': '#000000'});
        });

        it('should render style with multiple children', () => {
            const result = render(
                <Style>
                    <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                    <Layer id="background" type="background" paint={{'background-color': '#f8f4f0'}} />
                    <Layer id="water" type="fill" source="mapbox-streets" paint={{'fill-color': '#a0cfdf'}} />
                </Style>
            );

            assert.equal(result?.children.length, 3);
            assert.equal(result?.children[0]?.type, 'source');
            assert.equal(result?.children[1]?.type, 'layer');
            assert.equal(result?.children[2]?.type, 'layer');
        });
    });

    describe('toStyleJSON conversion', () => {
        it('should convert empty style to JSON', () => {
            const node = render(<Style />);
            const json = toStyleJSON(node!);

            assert.deepEqual(json, {
                version: 8,
                sources: {},
                layers: []
            });
        });

        it('should convert style with sources to JSON', () => {
            const node = render(
                <Style>
                    <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                    <Source id="terrain" type="raster-dem" url="mapbox://mapbox.terrain-rgb" />
                </Style>
            );
            const json = toStyleJSON(node!);

            assert.deepEqual(json.sources, {
                'mapbox-streets': {
                    type: 'vector',
                    url: 'mapbox://mapbox.mapbox-streets-v8'
                },
                'terrain': {
                    type: 'raster-dem',
                    url: 'mapbox://mapbox.terrain-rgb'
                }
            });
            assert.deepEqual(json.layers, []);
        });

        it('should convert style with layers to JSON', () => {
            const node = render(
                <Style>
                    <Layer id="background" type="background" paint={{'background-color': '#000'}} />
                    <Layer id="water" type="fill" source="mapbox-streets" paint={{'fill-color': '#00f'}} />
                </Style>
            );
            const json = toStyleJSON(node!);

            assert.equal((json.layers as unknown[]).length, 2);
            assert.equal((json.layers as any[])[0].id, 'background');
            assert.equal((json.layers as any[])[0].type, 'background');
            assert.equal((json.layers as any[])[1].id, 'water');
            assert.equal((json.layers as any[])[1].type, 'fill');
            assert.equal((json.layers as any[])[1].source, 'mapbox-streets');
        });

        it('should convert complete style to valid Mapbox GL JSON', () => {
            const node = render(
                <Style version={8}>
                    <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                    <Layer id="background" type="background" paint={{'background-color': '#f8f4f0'}} />
                    <Layer id="water" type="fill" source="mapbox-streets" paint={{'fill-color': '#a0cfdf'}} />
                </Style>
            );
            const json = toStyleJSON(node!);

            assert.equal(json.version, 8);
            assert.deepEqual(json.sources, {
                'mapbox-streets': {
                    type: 'vector',
                    url: 'mapbox://mapbox.mapbox-streets-v8'
                }
            });

            assert.equal((json.layers as any[]).length, 2);
            assert.equal((json.layers as any[])[0].id, 'background');
            assert.equal((json.layers as any[])[0].type, 'background');
            assert.deepEqual((json.layers as any[])[0].paint, {'background-color': '#f8f4f0'});
            assert.equal((json.layers as any[])[1].id, 'water');
            assert.equal((json.layers as any[])[1].type, 'fill');
            assert.equal((json.layers as any[])[1].source, 'mapbox-streets');
            assert.deepEqual((json.layers as any[])[1].paint, {'fill-color': '#a0cfdf'});
        });
    });

    describe('React Context integration', () => {
        it('should work with React Context', () => {
            const ThemeContext = createContext({color: '#default'});

            function ThemedLayer() {
                const theme = useContext(ThemeContext);
                return <Layer id="themed" type="background" paint={{'background-color': theme.color}} />;
            }

            const node = render(
                <ThemeContext.Provider value={{color: '#ff0000'}}>
                    <Style>
                        <ThemedLayer />
                    </Style>
                </ThemeContext.Provider>
            );

            assert.equal(node?.children[0]?.props.id, 'themed');
            assert.deepEqual(node?.children[0]?.props.paint, {'background-color': '#ff0000'});
        });

        it('should support nested context providers', () => {
            const ColorContext = createContext('#000');
            const OpacityContext = createContext(1);

            function StyledLayer() {
                const color = useContext(ColorContext);
                const opacity = useContext(OpacityContext);
                return <Layer id="styled" type="background" paint={{'background-color': color, 'background-opacity': opacity}} />;
            }

            const node = render(
                <ColorContext.Provider value="#ffffff">
                    <OpacityContext.Provider value={0.5}>
                        <Style>
                            <StyledLayer />
                        </Style>
                    </OpacityContext.Provider>
                </ColorContext.Provider>
            );

            assert.deepEqual(node?.children[0]?.props.paint, {'background-color': '#ffffff', 'background-opacity': 0.5});
        });
    });

    describe('Conditional rendering', () => {
        it('should support conditional layer rendering', () => {
            function ConditionalLayers({showWater}: {showWater: boolean}) {
                return (
                    <Style>
                        <Layer id="background" type="background" paint={{'background-color': '#000'}} />
                        {showWater && <Layer id="water" type="fill" paint={{'fill-color': '#00f'}} />}
                    </Style>
                );
            }

            const withWater = render(<ConditionalLayers showWater={true} />);
            assert.equal(withWater?.children.length, 2);
            assert.equal(withWater?.children[1]?.props.id, 'water');

            const withoutWater = render(<ConditionalLayers showWater={false} />);
            assert.equal(withoutWater?.children.length, 1);
            assert.equal(withoutWater?.children[0]?.props.id, 'background');
        });

        it('should handle null children', () => {
            const node = render(
                <Style>
                    {null}
                    <Layer id="test" type="background" paint={{'background-color': '#fff'}} />
                    {undefined}
                </Style>
            );

            assert.equal(node?.children.length, 1);
            assert.equal(node?.children[0]?.props.id, 'test');
        });
    });

    describe('Component composition', () => {
        it('should support custom component wrappers', () => {
            function BackgroundLayer({color}: {color: string}) {
                return <Layer id="bg" type="background" paint={{'background-color': color}} />;
            }

            function WaterLayer({color, source}: {color: string; source: string}) {
                return <Layer id="water" type="fill" source={source} paint={{'fill-color': color}} />;
            }

            const node = render(
                <Style>
                    <Source id="streets" type="vector" url="mapbox://streets" />
                    <BackgroundLayer color="#f0f0f0" />
                    <WaterLayer color="#a0cfdf" source="streets" />
                </Style>
            );

            assert.equal(node?.children.length, 3);
            assert.equal(node?.children[1]?.props.id, 'bg');
            assert.equal(node?.children[2]?.props.id, 'water');
        });

        it('should support mapping over data', () => {
            const colors = ['#ff0000', '#00ff00', '#0000ff'];

            const node = render(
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

            assert.equal(node?.children.length, 3);
            assert.equal(node?.children[0]?.props.id, 'layer-0');
            assert.deepEqual(node?.children[0]?.props.paint, {'background-color': '#ff0000'});
            assert.equal(node?.children[2]?.props.id, 'layer-2');
            assert.deepEqual(node?.children[2]?.props.paint, {'background-color': '#0000ff'});
        });
    });

    describe('Error handling', () => {
        it('should filter out text nodes', () => {
            const result = render(<Style>Text content not allowed</Style> as any);
            assert.ok(result === null || (result.type === 'style' && result.children.length === 0));
        });
    });

    describe('Props handling', () => {
        it('should not include children in props', () => {
            const node = render(
                <Style>
                    <Source id="test" type="vector" />
                </Style>
            );

            assert.equal(node?.children[0]?.props.hasOwnProperty('children'), false);
        });

        it('should preserve all valid props on layers', () => {
            const node = render(
                <Style>
                    <Layer
                        id="complex"
                        type="fill"
                        source="test-source"
                        paint={{'fill-color': '#fff', 'fill-opacity': 0.8}}
                    />
                </Style>
            );

            assert.equal(node?.children[0]?.props.id, 'complex');
            assert.equal(node?.children[0]?.props.type, 'fill');
            assert.equal(node?.children[0]?.props.source, 'test-source');
            assert.deepEqual(node?.children[0]?.props.paint, {'fill-color': '#fff', 'fill-opacity': 0.8});
        });
    });

    describe('Integration tests', () => {
        it('should produce valid Mapbox GL style from realistic example', () => {
            const ThemeContext = createContext({water: '#a0cfdf', background: '#f8f4f0'});

            function BackgroundLayer() {
                const theme = useContext(ThemeContext);
                return <Layer id="background" type="background" paint={{'background-color': theme.background}} />;
            }

            function WaterLayer({visible}: {visible: boolean}) {
                const theme = useContext(ThemeContext);
                if (!visible) return null;
                return <Layer id="water" type="fill" source="mapbox-streets" paint={{'fill-color': theme.water}} />;
            }

            const darkTheme = {water: '#1a365d', background: '#1a202c'};

            const node = render(
                <ThemeContext.Provider value={darkTheme}>
                    <Style>
                        <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                        <BackgroundLayer />
                        <WaterLayer visible={true} />
                    </Style>
                </ThemeContext.Provider>
            );

            const json = toStyleJSON(node!);

            assert.equal(json.version, 8);
            assert.equal(Object.keys(json.sources as object).length, 1);
            assert.equal((json.layers as unknown[]).length, 2);
            assert.equal((json.layers as any[])[0].paint['background-color'], '#1a202c');
            assert.equal((json.layers as any[])[1].paint['fill-color'], '#1a365d');
        });
    });
});
