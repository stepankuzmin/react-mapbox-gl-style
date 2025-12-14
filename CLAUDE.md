# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

React custom renderer for Mapbox GL styles using React Reconciler. Uses React components (with Context, conditional rendering, etc.) to generate Mapbox GL Style JSON declaratively.

## Commands

```bash
npm run tsc              # Type check
npm run lint             # ESLint with typescript-eslint and stylistic
npm run lint -- --fix    # Auto-fix lint issues
npm test                 # Run all tests
npm run test:watch       # Watch mode
npm run build            # Build with tsdown
npm run check:exports    # Validate exports with attw
npm run check:package    # Validate package with publint
```

Run a single test file:
```bash
npx tsx --test src/render.test.tsx
```

## Workflow

After every completed change:
```bash
npm run tsc && npm run lint -- --fix
```

## Architecture

### File Structure

- `src/types.ts` - StyleNode type (internal tree representation)
- `src/reconciler.ts` - React Reconciler in persistence mode
- `src/render.ts` - Entry point: React element → Mapbox GL Style JSON
- `src/components/` - Public components: Style, Source, Layer

### Reconciler (Persistence Mode)

Uses `react-reconciler` with `supportsMutation: false` and `supportsPersistence: true`:
- Tree is replaced atomically via `cloneInstance` and `replaceContainerChildren`
- No direct mutations - immutable updates only
- Custom host elements: 'style', 'source', 'layer' (lowercase strings)

### Data Flow

1. `render(<Style>...</Style>)` creates container
2. Reconciler builds StyleNode tree synchronously (`updateContainerSync`, `flushSyncWork`)
3. `render()` validates root is single `<Style>` element
4. Transforms StyleNode tree into Mapbox GL Style JSON

### Type Augmentation

`reconciler.ts` augments react-reconciler types with React 19-specific methods (`updateContainerSync`, `flushSyncWork`) missing from @types/react-reconciler.

## Key Constraints

- **No text nodes**: `createTextInstance` throws
- **Synchronous rendering**: Immediate output via `updateContainerSync`
- **Single root**: Only one `<Style>` component allowed as root
