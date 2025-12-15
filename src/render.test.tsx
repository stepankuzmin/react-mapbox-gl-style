import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {render} from './render.js';
import {Style} from './components/Style.js';
import {Source} from './components/Source.js';
import {Layer} from './components/Layer.js';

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
});
