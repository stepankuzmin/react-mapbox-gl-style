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
            // const {Schema, useSchema} = createSchema({primaryColor: 'red', secondaryColor: 'blue', size: 10});

            const {Schema, useConfig} = createSchema({
                showLabels: {default: ['literal', true], type: 'boolean'},
                primaryColor: {default: ['literal', '#ff0000'], type: 'color'}
            });

            function ThemedLayer() {
                const primaryColor = useConfig('primaryColor');
                return <Layer id="themed" type="background" paint={{'background-color': primaryColor}} />;
            }

            const json = render(
                <Style>
                    <Schema>
                        <ThemedLayer />
                    </Schema>
                </Style>
            );

            assert.deepEqual(json.layers, [
                {id: 'themed', type: 'background', paint: {'background-color': '#ff0000'}}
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
