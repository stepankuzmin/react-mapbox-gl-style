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

    it('should render style with custom version', () => {
        const json = render(<Style version={9} />);

        assert.deepEqual(json, {
            version: 9,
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
                <Layer id="water" type="fill" source="mapbox-streets" paint={{'fill-color': '#a0cfdf'}} />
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
                {id: 'water', type: 'fill', source: 'mapbox-streets', paint: {'fill-color': '#a0cfdf'}}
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
                <Source id="test" type="vector" />
            </Style>
        );

        assert.ok(json.sources['test']);
        assert.equal('children' in json.sources['test'], false);
    });

    it('should render layer with multiple paint properties', () => {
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

        assert.deepEqual(json.layers, [
            {id: 'complex', type: 'fill', source: 'test-source', paint: {'fill-color': '#fff', 'fill-opacity': 0.8}}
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
            {message: 'Root element must be <Style>'}
        );
    });

    it('should throw if root is a Source component', () => {
        assert.throws(
            () => render(<Source id="test" type="vector" />),
            {message: 'Root element must be <Style>'}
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
            {message: 'Only one root element allowed, got 2'}
        );
    });
});
