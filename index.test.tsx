import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {createContext, useContext} from 'react';
import {render, Style, Source, Layer} from './index.js';

describe('React Mapbox GL Styles Reconciler', () => {
    describe('Basic rendering', () => {
        it('should render an empty style', () => {
            const json = render(<Style />);

            assert.deepEqual(json, {
                version: 8,
                sources: {},
                layers: []
            });
        });

        it('should render style with custom version', () => {
            const json = render(<Style version={9} />);

            assert.equal(json.version, 9);
        });

        it('should render style with a source', () => {
            const json = render(
                <Style>
                    <Source id="test-source" type="vector" url="mapbox://test" />
                </Style>
            );

            assert.deepEqual(json.sources, {
                'test-source': {
                    type: 'vector',
                    url: 'mapbox://test'
                }
            });
            assert.deepEqual(json.layers, []);
        });

        it('should render style with a layer', () => {
            const json = render(
                <Style>
                    <Layer
                        id="background"
                        type="background"
                        paint={{'background-color': '#000000'}}
                    />
                </Style>
            );

            assert.equal((json.layers as unknown[]).length, 1);
            assert.equal((json.layers as any[])[0].id, 'background');
            assert.equal((json.layers as any[])[0].type, 'background');
            assert.deepEqual((json.layers as any[])[0].paint, {'background-color': '#000000'});
        });

        it('should render style with multiple children', () => {
            const json = render(
                <Style>
                    <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                    <Layer id="background" type="background" paint={{'background-color': '#f8f4f0'}} />
                    <Layer id="water" type="fill" source="mapbox-streets" paint={{'fill-color': '#a0cfdf'}} />
                </Style>
            );

            assert.deepEqual(json.sources, {
                'mapbox-streets': {
                    type: 'vector',
                    url: 'mapbox://mapbox.mapbox-streets-v8'
                }
            });
            assert.equal((json.layers as unknown[]).length, 2);
            assert.equal((json.layers as any[])[0].id, 'background');
            assert.equal((json.layers as any[])[1].id, 'water');
        });
    });


    describe('React Context integration', () => {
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

            assert.equal((json.layers as any[])[0].id, 'themed');
            assert.deepEqual((json.layers as any[])[0].paint, {'background-color': '#ff0000'});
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

            assert.deepEqual((json.layers as any[])[0].paint, {'background-color': '#ffffff', 'background-opacity': 0.5});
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
            assert.equal((withWater.layers as unknown[]).length, 2);
            assert.equal((withWater.layers as any[])[1].id, 'water');

            const withoutWater = render(<ConditionalLayers showWater={false} />);
            assert.equal((withoutWater.layers as unknown[]).length, 1);
            assert.equal((withoutWater.layers as any[])[0].id, 'background');
        });

        it('should handle null children', () => {
            const json = render(
                <Style>
                    {null}
                    <Layer id="test" type="background" paint={{'background-color': '#fff'}} />
                    {undefined}
                </Style>
            );

            assert.equal((json.layers as unknown[]).length, 1);
            assert.equal((json.layers as any[])[0].id, 'test');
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

            const json = render(
                <Style>
                    <Source id="streets" type="vector" url="mapbox://streets" />
                    <BackgroundLayer color="#f0f0f0" />
                    <WaterLayer color="#a0cfdf" source="streets" />
                </Style>
            );

            assert.equal((json.layers as unknown[]).length, 2);
            assert.equal((json.layers as any[])[0].id, 'bg');
            assert.equal((json.layers as any[])[1].id, 'water');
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

            assert.equal((json.layers as unknown[]).length, 3);
            assert.equal((json.layers as any[])[0].id, 'layer-0');
            assert.deepEqual((json.layers as any[])[0].paint, {'background-color': '#ff0000'});
            assert.equal((json.layers as any[])[2].id, 'layer-2');
            assert.deepEqual((json.layers as any[])[2].paint, {'background-color': '#0000ff'});
        });
    });

    describe('Error handling', () => {
        it('should filter out text nodes', () => {
            const json = render(<Style>Text content not allowed</Style> as any);
            assert.deepEqual(json.layers, []);
        });
    });

    describe('Props handling', () => {
        it('should not include children in props', () => {
            const json = render(
                <Style>
                    <Source id="test" type="vector" />
                </Style>
            );

            const source = (json.sources as any)['test'];
            assert.equal(source.hasOwnProperty('children'), false);
        });

        it('should preserve all valid props on layers', () => {
            const json = render(
                <Style>
                    <Layer
                        id="complex"
                        type="fill"
                        source="test-source"
                        paint={{'fill-color': '#fff', 'fill-opacity': 0.8}}
                    />
                </Style>
            );

            assert.equal((json.layers as any[])[0].id, 'complex');
            assert.equal((json.layers as any[])[0].type, 'fill');
            assert.equal((json.layers as any[])[0].source, 'test-source');
            assert.deepEqual((json.layers as any[])[0].paint, {'fill-color': '#fff', 'fill-opacity': 0.8});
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

            const json = render(
                <ThemeContext.Provider value={darkTheme}>
                    <Style>
                        <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                        <BackgroundLayer />
                        <WaterLayer visible={true} />
                    </Style>
                </ThemeContext.Provider>
            );

            assert.equal(json.version, 8);
            assert.equal(Object.keys(json.sources as object).length, 1);
            assert.equal((json.layers as unknown[]).length, 2);
            assert.equal((json.layers as any[])[0].paint['background-color'], '#1a202c');
            assert.equal((json.layers as any[])[1].paint['fill-color'], '#1a365d');
        });
    });
});
