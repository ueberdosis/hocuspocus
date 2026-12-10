# Contributing to Hocuspocus

Thanks for helping out! This guide covers setting up the repository, opening a pull request, and how changes get
released to npm.

For questions and ideas, [join the Tiptap Discord](https://discord.gg/WtJ49jGshW) or
[open an issue](https://github.com/ueberdosis/hocuspocus/issues/new/choose). Please report security issues as described
in [SECURITY.md](SECURITY.md), not in a public issue.

## Development setup

You need Node.js 22.13 or newer, [pnpm](https://pnpm.io) (the version is pinned in `package.json`, so
`corepack enable` picks the right one) and Docker for the Redis tests.

```bash
git clone git@github.com:ueberdosis/hocuspocus.git
cd hocuspocus
pnpm install
```

| Command | What it does |
| --- | --- |
| `pnpm playground` | Starts the demo backend and frontend in `playground/` |
| `docker compose up -d` | Starts Redis, which the tests need |
| `pnpm test` | Runs the test suite (ava) against the TypeScript sources |
| `pnpm lint` | Runs biome and the TypeScript type check |
| `pnpm build:packages` | Builds all packages to `packages/*/dist` |

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make your change and add tests for it.
3. Add a changeset if the change affects a published package (see below).
4. Run `pnpm lint` and `pnpm test` locally, then open a pull request against `main`. CI runs the tests and a build on
   Node.js 22 and 23.
5. A maintainer reviews it. Every change to `main` needs an approved pull request, maintainers included.

## Changesets

Releases are managed with [Changesets](https://github.com/changesets/changesets). A changeset is a small Markdown file
in `.changeset/` that says which packages changed, how big the change is, and what users should know about it. It
becomes the CHANGELOG entry.

```bash
pnpm changeset
```

Pick the packages you changed, the bump type and a short description for users of the package, then commit the
generated file with your change. It looks like this:

```markdown
---
"@hocuspocus/server": patch
---

Fix a crash when a client disconnects during authentication.
```

| Bump | Use it for |
| --- | --- |
| `patch` | Bug fixes and internal changes users notice (performance, dependencies) |
| `minor` | New features and options that don't break existing code |
| `major` | Breaking changes. Talk to the maintainers first. |

Changes that don't affect a published package (tests, CI, the playground, docs) don't need a changeset.

All `@hocuspocus/*` packages share one version and are always released together, so a changeset for one package bumps
all of them.

If a pull request is missing a changeset, a maintainer can add one before merging.

## How a change gets released

Nobody publishes from their machine. The [Publish workflow](.github/workflows/publish.yml) runs on every push to
`main` and does two things:

1. On the commit that merges a release pull request, it builds and publishes the new versions to npm and creates the
   `vX.Y.Z` GitHub release.
2. If there are changesets on `main`, it opens or updates a pull request called
   **"chore(release): publish a new version"**. That pull request bumps the versions, writes the CHANGELOGs and deletes
   the changesets.

**Before merging the release pull request,** check that it includes every changeset merged to `main`. The workflow
updates it after each merge, so wait until that run has finished. Code merged before the release pull request is part
of the release, so a breaking change that's missing from it would ship in a patch or minor version. If a late changeset
slips in anyway, the merged versions are still published and the late changeset goes into the next release pull
request.

**If publishing or creating the GitHub release fails,** later runs won't finish it: they don't publish packages or
create releases for an earlier version, so every package and the tag of a version come from the same commit.

- For a temporary failure, like a registry or network error, re-run the Publish workflow run of the release pull
  request's merge commit.
- If the fix needs a change to the code or the workflow, a re-run would build the same commit again. Merge the fix
  with a changeset instead. The next release pull request bumps all packages to a new version, and merging it
  publishes that version.
- Packages of the failed version that already reached npm stay there, because npm doesn't allow publishing a version
  twice. Deprecate them with `npm deprecate "@hocuspocus/<package>@<version>" "Incomplete release, use <new version>"`
  so nobody installs a mix of versions. The failed version gets no GitHub release.

```mermaid
flowchart TD
    A["Contributor opens a PR<br/>with code + changeset"] --> B{"Review and CI"}
    B -- changes requested --> A
    B -- approved --> C["PR merged into main"]
    C --> D["Publish workflow runs"]
    D --> E["Opens or updates the release PR<br/>'chore(release): publish a new version'"]
    E -.->|"more PRs with changesets<br/>are merged"| D
    E --> F{"Maintainer reviews<br/>the release PR"}
    F -- approved and merged --> G["Publish workflow runs again"]
    G --> H["Packages published to npm<br/>(trusted publishing, provenance)"]
    H --> I["vX.Y.Z tag and GitHub release created"]
```

Several pull requests can collect in one release: each merge with a changeset updates the open release pull request,
and the release happens whenever a maintainer merges it.

```mermaid
sequenceDiagram
    actor Dev as Contributor
    actor Maint as Maintainer
    participant Main as main branch
    participant WF as Publish workflow
    participant RPR as Release PR
    participant NPM as npm + GitHub release

    Dev->>Main: PR with changeset (after approval)
    Main->>WF: push
    WF->>RPR: open release PR (versions, CHANGELOGs)
    Dev->>Main: another PR with changeset
    Main->>WF: push
    WF->>RPR: update release PR
    Maint->>Main: approve and merge release PR
    Main->>WF: push
    WF->>NPM: publish packages, create vX.Y.Z release
```

### Pre-releases

Pre-releases (for example `4.11.0-next.0`, published under the `next` dist-tag) are built from the `next` branch in
Changesets' pre mode. The workflow refuses to publish from `next` outside pre mode, so a pre-release can never go out
as `latest` by accident.

```mermaid
flowchart LR
    A["Branch next<br/>from main"] --> B["pnpm changeset pre enter next<br/>(commit .changeset/pre.json)"]
    B --> C["PRs with changesets<br/>into next"]
    C --> D["Release PR on next<br/>4.11.0-next.0, -next.1, ..."]
    D --> E["Published to npm<br/>with the next dist-tag"]
    E --> C
    D --> F["Branch from next,<br/>pnpm changeset pre exit"]
    F --> G["PR from that branch<br/>into main"]
    G --> H["Release PR on main<br/>4.11.0 as latest"]
```

1. On `next`, run `pnpm changeset pre enter next` and commit `.changeset/pre.json`.
2. Merge pull requests with changesets into `next` as usual. The release pull request on `next` produces
   `-next.N` versions.
3. When the release is ready, create a branch from `next`, run `pnpm changeset pre exit` there and open a pull request
   into `main`. Once it's merged, the release pull request on `main` produces the stable version.

Don't push `pre exit` to `next` itself. The workflow on `next` only runs in pre mode and fails otherwise, so a stable
version can't be released from `next`.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE.md).
