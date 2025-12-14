# Release Process

This document describes how to release a new version of `mapbox-gl-styles-react` to npm and JSR.io.

## Automated Publishing

The package is automatically published to both npm and JSR.io when you push a git tag starting with `v`. The CI workflow (`.github/workflows/ci.yml`) handles both testing and publishing in a single file.

## Setup (One-time)

### 1. Configure npm Token

1. Generate an npm token:
   - Go to https://www.npmjs.com/settings/[your-username]/tokens
   - Click "Generate New Token" → Choose "Automation"
   - Copy the token

2. Add token to GitHub repository:
   - Go to https://github.com/stepankuzmin/react-mapbox-gl-style/settings/secrets/actions
   - Click "New repository secret"
   - Name: `NPM_TOKEN`
   - Value: [paste your npm token]
   - Click "Add secret"

### 2. Configure JSR Publishing (No token needed!)

JSR.io uses GitHub OIDC for authentication, so no manual token configuration is required. The workflow has the necessary permissions configured.

However, you need to link your GitHub repository to JSR.io:

1. Go to https://jsr.io
2. Sign in with GitHub
3. Create or access your scope (`@stepankuzmin`)
4. Go to package settings and link the GitHub repository

## Release Steps

### 1. Update Version

Update the version in both files:

```bash
# Edit package.json and jsr.json to update version
# For example, from 0.0.1 to 0.0.2
npm version patch  # or minor, or major
```

This command:
- Updates version in `package.json`
- Creates a git commit
- Creates a git tag

**Note:** You'll also need to manually update the version in `jsr.json` to match.

### 2. Update jsr.json Version

```bash
# Edit jsr.json to match the version
# Then amend the commit:
git add jsr.json
git commit --amend --no-edit
```

### 3. Push with Tags

```bash
git push && git push --tags
```

### 4. Monitor Release

- Watch the GitHub Actions workflow: https://github.com/stepankuzmin/react-mapbox-gl-style/actions
- The CI workflow will:
  - Run all tests and type checking (`test` job)
  - Build and publish the package (`publish` job, only on tags)
  - Publish to npm
  - Publish to JSR.io

### 5. Verify Publication

Check that the package is published:
- npm: https://www.npmjs.com/package/mapbox-gl-styles-react
- JSR: https://jsr.io/@stepankuzmin/mapbox-gl-styles-react

## Manual Publishing (if needed)

If automated publishing fails, you can publish manually:

### npm
```bash
npm test
npm run build
npm publish --access public
```

### JSR.io
```bash
git add . && git commit -m "release version"
npx jsr publish
```

## Version Guidelines

Follow semantic versioning:
- **Patch** (0.0.X): Bug fixes, no API changes
- **Minor** (0.X.0): New features, backward compatible
- **Major** (X.0.0): Breaking changes

## Troubleshooting

### npm publish fails with "401 Unauthorized"
- Check that `NPM_TOKEN` secret is set correctly
- Verify the token has "Automation" permission
- Token might have expired - generate a new one

### JSR publish fails
- Ensure the GitHub repository is linked in JSR.io settings
- Check that the workflow has `id-token: write` permission
- Verify the jsr.json file has the correct version

### Tests fail in CI
- Run `npm test` locally to reproduce
- Ensure all tests pass before pushing tags
- Check the CI logs for specific errors

## Pre-release Checklist

Before creating a release tag:

- [ ] All tests pass locally (`npm test`)
- [ ] TypeScript compiles without errors (`npm run tsc`)
- [ ] Version updated in `package.json` and `jsr.json`
- [ ] CHANGELOG.md updated (if applicable)
- [ ] Changes committed and pushed to main
- [ ] CI passing on main branch
