# Changesets

Releases of the `@hocuspocus/*` packages are managed with [Changesets](https://github.com/changesets/changesets).

## Adding a changeset

Every pull request that changes a published package needs a changeset:

```bash
pnpm changeset
```

Pick the packages you changed and the bump type (`patch`, `minor` or `major`), then describe the change for users of
the package. The command writes a Markdown file to this folder. Commit it together with your change.

Changes that don't affect a published package (tests, CI, the playground, docs) don't need a changeset.

All `@hocuspocus/*` packages are released together with the same version, so a changeset for one package bumps all of
them.

## Releasing

1. When changesets reach `main`, the [Publish workflow](../.github/workflows/publish.yml) opens (or updates) a pull
   request called "chore(release): publish a new version". It bumps the versions, updates the CHANGELOGs and deletes
   the changesets.
2. Merging that pull request publishes the packages to npm and creates the `vX.Y.Z` GitHub release.

Pre-releases work the same way on the `next` branch. Enter pre mode there first with `pnpm changeset pre enter next`.
Versions then look like `4.11.0-next.0` and are published with the `next` dist-tag. The workflow refuses to publish
from `next` outside pre mode. Leave pre mode with `pnpm changeset pre exit` before merging `next` back into `main`.
