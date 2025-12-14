# mapbox-gl-styles-react

React reconciler for [Mapbox GL Style Specification](https://docs.mapbox.com/style-spec/reference/). Build map styles declaratively using React components.

## Installation

```bash
npm install mapbox-gl-styles-react react
```

## Usage

### Basic Example

```tsx
import {render, Style, Source, Layer} from 'mapbox-gl-styles-react';

const style = render(
  <Style>
    <Source id="streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
    <Layer id="background" type="background" paint={{'background-color': '#f8f4f0'}} />
    <Layer id="water" type="fill" source="streets" paint={{'fill-color': '#a0cfdf'}} />
  </Style>
);

console.log(JSON.stringify(style, null, 2));
// {
//   "version": 8,
//   "sources": { "streets": { "type": "vector", "url": "mapbox://mapbox.mapbox-streets-v8" } },
//   "layers": [
//     { "id": "background", "type": "background", "paint": { "background-color": "#f8f4f0" } },
//     { "id": "water", "type": "fill", "source": "streets", "paint": { "fill-color": "#a0cfdf" } }
//   ]
// }
```

### With React Features

Use context, conditionals, and composition to build dynamic styles:

```tsx
import {createContext, useContext} from 'react';
import {render, Style, Source, Layer} from 'mapbox-gl-styles-react';

const ThemeContext = createContext({water: '#a0cfdf', background: '#f8f4f0'});

function BackgroundLayer() {
  const theme = useContext(ThemeContext);
  return <Layer id="background" type="background" paint={{'background-color': theme.background}} />;
}

function WaterLayer({visible}: {visible: boolean}) {
  const theme = useContext(ThemeContext);
  if (!visible) return null;
  return <Layer id="water" type="fill" source="streets" paint={{'fill-color': theme.water}} />;
}

const darkTheme = {water: '#1a365d', background: '#1a202c'};

const style = render(
  <ThemeContext.Provider value={darkTheme}>
    <Style>
      <Source id="streets" type="vector" url="mapbox://mapbox.mapbox-streets-v8" />
      <BackgroundLayer />
      <WaterLayer visible={true} />
    </Style>
  </ThemeContext.Provider>
);
```

## API

- **`render(element)`** - Renders a React element tree to Mapbox GL Style JSON
- **`<Style>`** - Root component (required)
- **`<Source id type ...>`** - Defines a data source
- **`<Layer id type ...>`** - Defines a style layer

## License

MIT
