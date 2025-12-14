import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {render} from '../render.js';
import {Style} from './Style.js';
import {Layer} from './Layer.js';

describe('Layer component', () => {
    it('should create a background layer', () => {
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

    it('should create a fill layer with source', () => {
        const json = render(
            <Style>
                <Layer
                    id="water"
                    type="fill"
                    source="mapbox-streets"
                    paint={{'fill-color': '#a0cfdf'}}
                />
            </Style>
        );

        assert.deepEqual(json.layers, [
            {id: 'water', type: 'fill', source: 'mapbox-streets', paint: {'fill-color': '#a0cfdf'}}
        ]);
    });

    it('should preserve all valid props on layers', () => {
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

    it('should support multiple layers', () => {
        const json = render(
            <Style>
                <Layer id="layer1" type="background" paint={{'background-color': '#000'}} />
                <Layer id="layer2" type="background" paint={{'background-color': '#fff'}} />
            </Style>
        );

        assert.deepEqual(json.layers, [
            {id: 'layer1', type: 'background', paint: {'background-color': '#000'}},
            {id: 'layer2', type: 'background', paint: {'background-color': '#fff'}}
        ]);
    });
});
