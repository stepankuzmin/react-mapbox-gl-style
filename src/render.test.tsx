import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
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

    it('should throw on text nodes', () => {
        assert.throws(
            () => render(<Style>Text content not allowed</Style> as any),
            {message: 'render() requires a <Style> component as root'}
        );
    });

    it('should throw if root is not a Style component', () => {
        assert.throws(
            () => render(<Layer id="test" type="background" /> as any),
            {message: 'render() requires a <Style> component as root, got <layer>'}
        );
    });

    it('should throw if root is a Source component', () => {
        assert.throws(
            () => render(<Source id="test" type="vector" /> as any),
            {message: 'render() requires a <Style> component as root, got <source>'}
        );
    });

    it('should throw if multiple root elements are passed', () => {
        assert.throws(
            () => render(<><Style /><Style /></> as any),
            {message: 'render() accepts only one root element, got 2'}
        );
    });
});
