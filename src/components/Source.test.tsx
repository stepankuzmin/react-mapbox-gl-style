import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {render} from '../render.js';
import {Style} from './Style.js';
import {Source} from './Source.js';

describe('Source component', () => {
    it('should create a vector source', () => {
        const json = render(
            <Style>
                <Source id="test-source" type="vector" url="mapbox://test" />
            </Style>
        );

        assert.deepEqual(json.sources['test-source'], {
            type: 'vector',
            url: 'mapbox://test'
        });
    });

    it('should create a raster source', () => {
        const json = render(
            <Style>
                <Source id="raster-source" type="raster" tiles={['https://example.com/{z}/{x}/{y}.png']} />
            </Style>
        );

        const source = json.sources['raster-source'];
        assert.ok(source);
        assert.equal(source.type, 'raster');
        assert.deepEqual((source as any).tiles, ['https://example.com/{z}/{x}/{y}.png']);
    });

    it('should not include children in props', () => {
        const json = render(
            <Style>
                <Source id="test" type="vector" />
            </Style>
        );

        const source = (json.sources as any)['test'];
        assert.equal(source.hasOwnProperty('children'), false);
    });

    it('should support multiple sources', () => {
        const json = render(
            <Style>
                <Source id="source1" type="vector" url="mapbox://one" />
                <Source id="source2" type="vector" url="mapbox://two" />
            </Style>
        );

        assert.ok(json.sources['source1']);
        assert.ok(json.sources['source2']);
        assert.equal(Object.keys(json.sources as object).length, 2);
    });
});
