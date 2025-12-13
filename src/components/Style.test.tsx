import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {render} from '../render.js';
import {Style} from './Style.js';
import {Source} from './Source.js';

describe('Style component', () => {
    it('should create a style element with default version 8', () => {
        const json = render(<Style />);
        assert.equal(json.version, 8);
    });

    it('should accept custom version', () => {
        const json = render(<Style version={9} />);
        assert.equal(json.version, 9);
    });

    it('should handle children', () => {
        const json = render(
            <Style>
                <Source id="test" type="vector" />
            </Style>
        );
        assert.ok(json.sources['test']);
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
