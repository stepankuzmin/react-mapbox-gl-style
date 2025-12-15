import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {render} from './render.js';
import {Style} from './components/Style.js';
import {Source} from './components/Source.js';
import {Layer} from './components/Layer.js';
import {Terrain} from './components/Terrain.js';
import {Fog} from './components/Fog.js';
import {Transition} from './components/Transition.js';
import {Projection} from './components/Projection.js';
import {Lights} from './components/Lights.js';
import {AmbientLight} from './components/AmbientLight.js';
import {DirectionalLight} from './components/DirectionalLight.js';
import {FlatLight} from './components/FlatLight.js';
import {VectorSource} from './components/VectorSource.js';
import {GeoJSONSource} from './components/GeoJSONSource.js';
import {RasterSource} from './components/RasterSource.js';
import {RasterDemSource} from './components/RasterDemSource.js';

describe('render', () => {
    it('should render an empty style', () => {
        const json = render(<Style />);

        assert.deepEqual(json, {
            version: 8,
            sources: {},
            layers: []
        });
    });

    it('should render style with version 8', () => {
        const json = render(<Style version={8} />);

        assert.deepEqual(json, {
            version: 8,
            sources: {},
            layers: []
        });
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

        assert.deepEqual(json.layers, [
            {id: 'background', type: 'background', paint: {'background-color': '#000000'}}
        ]);
    });

    it('should render style with multiple children', () => {
        const json = render(
            <Style>
                <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                <Layer id="background" type="background" paint={{'background-color': '#f8f4f0'}} />
                <Layer id="water" type="fill" source="mapbox-streets" source-layer="water" paint={{'fill-color': '#a0cfdf'}} />
            </Style>
        );

        assert.deepEqual(json, {
            version: 8,
            sources: {
                'mapbox-streets': {
                    type: 'vector',
                    url: 'mapbox://mapbox.mapbox-streets-v8'
                }
            },
            layers: [
                {id: 'background', type: 'background', paint: {'background-color': '#f8f4f0'}},
                {'id': 'water', 'type': 'fill', 'source': 'mapbox-streets', 'source-layer': 'water', 'paint': {'fill-color': '#a0cfdf'}}
            ]
        });
    });

    it('should render style with a raster source', () => {
        const json = render(
            <Style>
                <Source id="raster" type="raster" tiles={['https://example.com/{z}/{x}/{y}.png']} />
            </Style>
        );

        assert.deepEqual(json.sources['raster'], {
            type: 'raster',
            tiles: ['https://example.com/{z}/{x}/{y}.png']
        });
    });

    it('should render style with multiple sources', () => {
        const json = render(
            <Style>
                <Source id="source1" type="vector" url="mapbox://one" />
                <Source id="source2" type="vector" url="mapbox://two" />
            </Style>
        );

        assert.deepEqual(json.sources, {
            source1: {type: 'vector', url: 'mapbox://one'},
            source2: {type: 'vector', url: 'mapbox://two'}
        });
    });

    it('should not include children in source props', () => {
        const json = render(
            <Style>
                <Source id="test" type="vector" url="mapbox://test" />
            </Style>
        );

        assert.ok(json.sources['test']);
        assert.equal('children' in json.sources['test'], false);
    });

    it('should render layer with multiple paint properties', () => {
        const json = render(
            <Style>
                <Source id="test-source" type="vector" url="mapbox://test" />
                <Layer
                    id="complex"
                    type="fill"
                    source="test-source"
                    source-layer="test-layer"
                    paint={{'fill-color': '#fff', 'fill-opacity': 0.8}}
                />
            </Style>
        );

        assert.deepEqual(json.layers, [
            {'id': 'complex', 'type': 'fill', 'source': 'test-source', 'source-layer': 'test-layer', 'paint': {'fill-color': '#fff', 'fill-opacity': 0.8}}
        ]);
    });

    it('should throw on text nodes', () => {
        assert.throws(
            () => render(<Style>Text content not allowed</Style>),
            {message: 'Text nodes are not supported'}
        );
    });

    it('should throw if root is not a Style component', () => {
        assert.throws(
            () => render(<Layer id="test" type="background" />),
            {message: 'Root element must be a <Style> component'}
        );
    });

    it('should throw if root is a Source component', () => {
        assert.throws(
            () => render(<Source id="test" type="vector" />),
            {message: 'Root element must be a <Style> component'}
        );
    });

    it('should throw if multiple root elements are passed', () => {
        assert.throws(
            () => render(
                <>
                    <Style />
                    <Style />
                </>
            ),
            {message: 'Only one root <Style> component allowed, got 2'}
        );
    });

    describe('validation', () => {
        it('should throw when layer is missing required id', () => {
            assert.throws(
                // @ts-expect-error - Testing runtime validation
                () => render(<Style><Layer type="background" /></Style>),
                {message: /Style validation failed/}
            );
        });

        it('should throw when layer is missing required type', () => {
            assert.throws(
                // @ts-expect-error - Testing runtime validation
                () => render(<Style><Layer id="test" /></Style>),
                {message: /Style validation failed/}
            );
        });

        it('should throw when layer references non-existent source', () => {
            assert.throws(
                () => render(
                    <Style>
                        <Layer id="test" type="fill" source="non-existent" />
                    </Style>
                ),
                {message: /Style validation failed/}
            );
        });

        it('should throw when source is missing required type', () => {
            assert.throws(
                // @ts-expect-error - Testing runtime validation
                () => render(<Style><Source id="test" /></Style>),
                {message: /Style validation failed/}
            );
        });

        it('should pass validation for valid styles', () => {
            assert.doesNotThrow(() => {
                render(
                    <Style>
                        <Source id="mapbox-streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
                        <Layer id="background" type="background" paint={{'background-color': '#f8f4f0'}} />
                        <Layer id="water" type="fill" source="mapbox-streets" source-layer="water" paint={{'fill-color': '#a0cfdf'}} />
                    </Style>
                );
            });
        });
    });

    describe('terrain', () => {
        it('should render terrain', () => {
            const json = render(
                <Style>
                    <Source id="mapbox-dem" type="raster-dem" url="mapbox://mapbox.terrain-rgb" />
                    <Terrain source="mapbox-dem" exaggeration={1.5} />
                </Style>
            );

            assert.deepEqual(json.terrain, {
                source: 'mapbox-dem',
                exaggeration: 1.5
            });
        });

        it('should not include terrain if not specified', () => {
            const json = render(<Style />);
            assert.equal('terrain' in json, false);
        });

        it('should throw on duplicate terrain', () => {
            assert.throws(
                () => render(
                    <Style>
                        <Source id="dem1" type="raster-dem" url="mapbox://dem1" />
                        <Source id="dem2" type="raster-dem" url="mapbox://dem2" />
                        <Terrain source="dem1" />
                        <Terrain source="dem2" />
                    </Style>
                ),
                {message: 'Only one <Terrain> component allowed'}
            );
        });
    });

    describe('fog', () => {
        it('should render fog', () => {
            const json = render(
                <Style>
                    <Fog range={[0.5, 10]} color="#ffffff" />
                </Style>
            );

            assert.deepEqual(json.fog, {
                range: [0.5, 10],
                color: '#ffffff'
            });
        });

        it('should not include fog if not specified', () => {
            const json = render(<Style />);
            assert.equal('fog' in json, false);
        });

        it('should throw on duplicate fog', () => {
            assert.throws(
                () => render(
                    <Style>
                        <Fog range={[0, 5]} color="#000" />
                        <Fog range={[1, 10]} color="#fff" />
                    </Style>
                ),
                {message: 'Only one <Fog> component allowed'}
            );
        });
    });

    describe('transition', () => {
        it('should render transition', () => {
            const json = render(
                <Style>
                    <Transition duration={300} delay={0} />
                </Style>
            );

            assert.deepEqual(json.transition, {
                duration: 300,
                delay: 0
            });
        });

        it('should not include transition if not specified', () => {
            const json = render(<Style />);
            assert.equal('transition' in json, false);
        });

        it('should throw on duplicate transition', () => {
            assert.throws(
                () => render(
                    <Style>
                        <Transition duration={300} />
                        <Transition duration={500} />
                    </Style>
                ),
                {message: 'Only one <Transition> component allowed'}
            );
        });
    });

    describe('projection', () => {
        it('should render projection', () => {
            const json = render(
                <Style>
                    <Projection name="globe" />
                </Style>
            );

            assert.deepEqual(json.projection, {name: 'globe'});
        });

        it('should not include projection if not specified', () => {
            const json = render(<Style />);
            assert.equal('projection' in json, false);
        });

        it('should throw on duplicate projection', () => {
            assert.throws(
                () => render(
                    <Style>
                        <Projection name="globe" />
                        <Projection name="mercator" />
                    </Style>
                ),
                {message: 'Only one <Projection> component allowed'}
            );
        });
    });

    describe('lights', () => {
        it('should render lights with ambient light', () => {
            const json = render(
                <Style>
                    <Lights>
                        <AmbientLight id="ambient" properties={{intensity: 0.5}} />
                    </Lights>
                </Style>
            );

            assert.deepEqual(json.lights, [
                {id: 'ambient', type: 'ambient', properties: {intensity: 0.5}}
            ]);
        });

        it('should render lights with multiple types', () => {
            const json = render(
                <Style>
                    <Lights>
                        <AmbientLight id="ambient" properties={{intensity: 0.3}} />
                        <DirectionalLight id="sun" properties={{direction: [0, 0], intensity: 0.8}} />
                        <FlatLight id="flat" properties={{intensity: 0.5}} />
                    </Lights>
                </Style>
            );

            assert.equal(json.lights?.length, 3);
            assert.equal(json.lights?.[0]?.type, 'ambient');
            assert.equal(json.lights?.[1]?.type, 'directional');
            assert.equal(json.lights?.[2]?.type, 'flat');
        });

        it('should not include lights if not specified', () => {
            const json = render(<Style />);
            assert.equal('lights' in json, false);
        });
    });

    describe('typed sources', () => {
        it('should render VectorSource with correct type', () => {
            const json = render(
                <Style>
                    <VectorSource id="streets" url="mapbox://mapbox.mapbox-streets-v8" />
                </Style>
            );

            assert.deepEqual(json.sources.streets, {
                type: 'vector',
                url: 'mapbox://mapbox.mapbox-streets-v8'
            });
        });

        it('should render GeoJSONSource with correct type', () => {
            const json = render(
                <Style>
                    <GeoJSONSource id="points" data={{type: 'FeatureCollection', features: []}} />
                </Style>
            );

            assert.equal(json.sources.points?.type, 'geojson');
        });

        it('should render RasterSource with correct type', () => {
            const json = render(
                <Style>
                    <RasterSource id="satellite" tiles={['https://example.com/{z}/{x}/{y}.png']} />
                </Style>
            );

            assert.equal(json.sources.satellite?.type, 'raster');
        });

        it('should render RasterDemSource with correct type', () => {
            const json = render(
                <Style>
                    <RasterDemSource id="terrain" url="mapbox://mapbox.terrain-rgb" />
                </Style>
            );

            assert.deepEqual(json.sources.terrain, {
                type: 'raster-dem',
                url: 'mapbox://mapbox.terrain-rgb'
            });
        });
    });
});
