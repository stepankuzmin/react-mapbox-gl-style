# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an experimental React custom renderer for Mapbox GL styles using React Reconciler. It demonstrates how to use React components (with Context, conditional rendering, etc.) to generate Mapbox GL Style JSON declaratively.

## Commands

- **Lint**: `npm run lint` - Runs ESLint with typescript-eslint and stylistic rules
- **Type check**: `npm run tsc` - Runs TypeScript compiler to check types
- **Run tests**: `npm test` - Runs all unit tests using Node's built-in test runner
- **Watch tests**: `npm run test:watch` - Runs tests in watch mode for development

## Workflow

After every completed change, run:
```bash
npm run tsc && npm run lint -- --fix
```

## Architecture

### Core Reconciler (index.tsx)

The project uses `react-reconciler` in **persistence mode** (not mutation mode):
- `supportsMutation: false` and `supportsPersistence: true`
- Tree is replaced atomically on updates via `cloneInstance` and `replaceContainerChildren`
- No direct mutations to nodes - immutable updates only

### Key Types

- **StyleNode**: Internal tree representation with `type` ('style' | 'source' | 'layer'), `props`, and `children[]`
- Host elements: 'style', 'source', 'layer' (lower-case strings, not React components)

### Component Architecture

1. **Custom host elements**: React creates 'style', 'source', 'layer' nodes via `React.createElement`
2. **Public components**: `<Style>`, `<Source>`, `<Layer>` wrap host elements and provide React-friendly API
3. **Reconciler flow**:
   - `render()` creates container, updates it synchronously
   - `toStyleJSON()` transforms StyleNode tree into Mapbox GL JSON format

### Type Augmentation

`react-reconciler.d.ts` augments the reconciler types with React 19-specific methods (`updateContainerSync`, `flushSyncWork`) missing from @types/react-reconciler.

## Key Constraints

- **No text nodes**: `createTextInstance` throws - only element nodes allowed
- **Synchronous rendering**: Uses `updateContainerSync` and `flushSyncWork` for immediate output
- **Single-file implementation**: Everything is in index.tsx for demonstration purposes

## Testing

Uses Node.js built-in test runner via `tsx --test`. Test file `index.test.tsx` covers basic rendering, JSON conversion, Context integration, conditional rendering, component composition, error handling, props handling, and integration tests.
