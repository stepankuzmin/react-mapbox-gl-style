import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {createContext, useContext} from 'react';
import {render} from './render.js';
import {Style} from './components/Style.js';
import {Source} from './components/Source.js';
import {Layer} from './components/Layer.js';

describe('Integration tests', () => {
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
                        {showWater && <Layer id="water" type="fill" source="water-source" paint={{'fill-color': '#00f'}} />}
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
