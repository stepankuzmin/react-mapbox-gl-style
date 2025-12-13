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

    it('should filter out text nodes', () => {
        const json = render(<Style>Text content not allowed</Style> as any);
        assert.deepEqual(json.layers, []);
    });
});
