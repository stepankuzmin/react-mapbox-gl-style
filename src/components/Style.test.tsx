import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {render} from '../render.js';
import {Style} from './Style.js';
import {Source} from './Source.js';

describe('Style component', () => {
    it('should create a style element with default version 8', () => {
        const json = render(<Style />);
        assert.deepEqual(json, {version: 8, sources: {}, layers: []});
    });

    it('should accept custom version', () => {
        const json = render(<Style version={9} />);
        assert.deepEqual(json, {version: 9, sources: {}, layers: []});
    });

    it('should handle children', () => {
        const json = render(
            <Style>
                <Source id="test" type="vector" />
            </Style>
        );
        assert.deepEqual(json.sources, {test: {type: 'vector'}});
    });

    it('should handle null children', () => {
        const json = render(
            <Style>
                {null}
                {undefined}
            </Style>
        );
        assert.deepEqual(json.sources, {});
        assert.deepEqual(json.layers, []);
    });
});
