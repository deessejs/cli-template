<p align="center">
  <img src="public/banner-ds.jpg" alt="CLI Template banner" width="900">
</p>

<h1 align="center">CLI Template</h1>

<p align="center">
  <strong>Production-ready TypeScript CLI starter.</strong>
  pnpm workspaces · Turborepo · Vitest · Changesets · Commander · tsup · Publish in minutes.
</p>

<p align="center">
  <a href="https://github.com/deessejs/cli-template/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/deessejs/cli-template" alt="License">
  </a>
  <a href="https://github.com/deessejs/cli-template/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/deessejs/cli-template/ci.yml?label=CI" alt="CI">
  </a>
  <a href="https://github.com/deessejs/cli-template/stargazers">
    <img src="https://img.shields.io/github/stars/deessejs/cli-template?style=social" alt="Stars">
  </a>
</p>

<p align="center">
  <a href="https://github.com/deessejs/cli-template/generate">
    <img src="https://img.shields.io/badge/Use%20this%20template-2ea44f?style=for-the-badge&logo=github" alt="Use this template">
  </a>
</p>

> 👉 **Building a SaaS app, not a CLI?** See [`deessejs/saas-template`](https://github.com/deessejs/saas-template) — a full single-tenant SaaS starter with Next.js, Better Auth, Drizzle, and three deployable apps.

---

## Start here

After clicking **Use this template**, do these steps before your first commit:

```bash
# 1. Install
pnpm install --frozen-lockfile

# 2. Rename the SDK, the CLI, the binary and the repository in one pass
pnpm setup
#    It asks for the SDK name (for example @acme/widget-sdk), the CLI name
#    (@acme/widget-cli), the binary (widget) and the GitHub repo (acme/widget).
#    It renames the SDK directory to its basename (packages/widget-sdk), and
#    rewrites every file, the pnpm lockfile and the workflows included.
#    Non-interactive: pnpm setup --yes --name ... --cli-name ... --bin ... --repo ...

# 3. Point the repo at yourself
#    .github/CODEOWNERS  → your team
#    LICENSE             → copyright holder

# 4. Verify everything is green
pnpm lint && pnpm type-check && pnpm test:run && pnpm build
```

That's it. Write code in `packages/<sdk>/src/` and `apps/cli/src/`. npm publishing stays off until
you opt in, see [Publishing to npm](#publishing-to-npm-opt-in).

## Publishing to npm (opt-in)

npm publishing is **off by default**, in this template and in every project generated from it. The
`Release` workflow publishes only when the repository variable `NPM_RELEASE_ENABLED` is `true`.
Nothing is published until you set it.

To build and run the generated project:

```bash
pnpm install --frozen-lockfile
pnpm build
node apps/cli/dist/index.js --help    # the first command; use your binary name once you ran pnpm setup
```

To enable npm releases on your own repository:

1. Set the repository variable `NPM_RELEASE_ENABLED` to `true` (Settings → Secrets and variables →
   Actions → Variables).
2. For each published package (the SDK and the CLI), add a Trusted Publisher on npmjs.com pointing at
   the repository and the workflow file `release.yml`. No `NPM_TOKEN` is needed.
3. The SDK owns the public runtime contract used by both packages. The CLI depends on the SDK with
   `workspace:^`, which pnpm rewrites to the SDK's semver range in its npm tarball. The private core
   package only re-exports the SDK contract; neither public package depends on or embeds core.
   CI packs both tarballs, checks their recursive contents, and installs them in a clean project
   before running the installed CLI bin.

The proof for the generation path, the rename and the frozen install is the `Generated project`
workflow. It runs on pull requests and on pushes to `main`, `staging` and `dev`.
The separate `pkg.pr.new` preview workflow is also opt-in through the
`PREVIEW_RELEASE_ENABLED` repository variable.

## What's included

| Layer            | What you get                                                                          | Why it matters                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **CLI app**      | `apps/cli` — Commander-based entry point, `tsup` build with shebang + ESM + types     | Ships as an installable binary. One source of truth, one bundle path.                             |
| **SDK library**  | `packages/sdk` — ESM-only, `exports` map, separate build tsconfig, `files` allowlist  | Publishes clean. No source, tests, or configs in the tarball.                                     |
| **Core library** | `packages/core` — private compatibility facade                                          | Keeps the internal workspace API while the SDK owns the public runtime contract. Never published. |
| **Docs site**    | `apps/web` — Next.js 16 + Fumadocs, MDX content, full-text search, `llms.txt`         | Deployable docs from day one, LLM-readable by default.                                            |
| **Testing**      | Vitest, node environment, globals enabled                                             | Fast, zero-config, ESM-native. CLI gets unit tests and `node:child_process` integration tests.    |
| **Releases**     | Changesets + publish workflow, off until `NPM_RELEASE_ENABLED` is `true`              | Semver and changelogs are decided in the PR, not at publish time.                                 |
| **CI**           | Lint, type-check, test, build, coverage — each its own workflow, all with Turbo cache | Failures name themselves. The coverage workflow posts a PR comment with thresholds, never blocks. |
| **Tooling**      | pnpm 10 workspaces, Turborepo v2, Oxlint, Oxfmt, husky                                | One command lints, types, tests, builds the whole workspace.                                      |
| **Governance**   | 5 issue templates, PR template, CODEOWNERS, Dependabot, SECURITY.md                   | The paperwork a public repo needs, already filled in.                                             |

## Why this template

- **Modern, but boring where it matters.** TypeScript 6, Vitest 4, Turborepo 2, Next.js 16, Commander, tsup. Chosen because they're the default for new TypeScript CLIs in 2026.
- **Publishing is solved.** Changesets is initialized for both the SDK and the CLI, the `exports` and `bin` maps are correct, and tarballs ship `dist/` and nothing else. You don't have to learn npm packaging to ship.
- **The docs site is real.** Fumadocs with search and `llms.txt` routes, not a placeholder README rendered as HTML.
- **Monorepo from the start, without the tax.** One SDK + one CLI today, ten workspaces tomorrow. Turbo already knows the dependency graph.
- **CI that tells you what broke.** Five separate workflows instead of one wall of logs.

## Requirements

- Node.js **22+** (`engines.node: ">=22"` is enforced)
- pnpm **10+** — run `corepack enable` if you don't have it
- An npm account with publish rights to your scope, for releases only

## Available commands

Run from the repo root.

| Command              | What it does                                                                  |
| -------------------- | ----------------------------------------------------------------------------- |
| `pnpm dev`           | Start the docs site in dev mode                                               |
| `pnpm build`         | Build every workspace                                                         |
| `pnpm test`          | Run tests in watch mode                                                       |
| `pnpm test:run`      | Run tests once, then exit — use this in scripts                               |
| `pnpm test:coverage` | Run tests once with V8 coverage and write reports to `packages/sdk/coverage/` |
| `pnpm coverage`      | Workspace alias for `pnpm test:coverage`                                      |
| `pnpm lint`          | Lint every workspace                                                          |
| `pnpm type-check`    | Type-check every workspace                                                    |
| `pnpm format`        | Format files Git reports as changed (staged, unstaged, untracked), with Oxfmt |
| `pnpm format:check`  | Check formatting without writing                                              |
| `pnpm changeset`     | Record a version bump and changelog entry                                     |
| `pnpm clean`         | Remove build outputs and `node_modules`                                       |

Scoped to a single workspace:

```bash
pnpm --filter @template/sdk build
pnpm --filter @template/cli build
pnpm --filter @template/sdk test
pnpm --filter web dev
```

## Project structure

```
.
├── apps/
│   ├── cli/                  # The publishable CLI — Commander + tsup, distributable as a binary
│   └── web/                  # Next.js 16 + Fumadocs documentation site
│       ├── content/docs/     # Your MDX pages
│       └── src/app/          # Routes, incl. llms.txt and OG image generation
├── packages/
│   ├── core/                 # Internal core facade — private, never published
│   │   ├── src/              # Re-exports the SDK-owned runtime contract
│   │   └── tests/            # Vitest suites
│   └── sdk/                  # The publishable SDK library — rename this
│       ├── src/              # Source
│       ├── tests/            # Vitest suites (outside src so dist/ stays clean)
│       ├── tsconfig.json     # Editor / type-check config (noEmit, includes tests)
│       └── tsconfig.build.json  # Build config (emits dist/, excludes tests)
├── .changeset/               # Pending version bumps
├── .github/
│   ├── workflows/            # lint, types, tests, build, coverage, release
│   └── ISSUE_TEMPLATE/       # bug, feature, docs, refactor, task
├── pnpm-workspace.yaml
└── turbo.json                # Task pipeline and cache config
```

## Adding a workspace

```bash
mkdir -p packages/my-sdk/src
# or
mkdir -p apps/my-cli/src
```

Copy `package.json`, `tsconfig.json`, `tsconfig.build.json` (and `tsup.config.ts` for CLIs),
and `vitest.config.ts` from `packages/sdk` (or `apps/cli` for a CLI),
then update the `name`. Turbo and pnpm pick it up on the next `pnpm install` — the workspace
glob is `packages/*` and `apps/*`, so there's no registry to edit.

To depend on it from another workspace package:

```json
{
  "dependencies": {
    "@your-scope/my-sdk": "workspace:*"
  }
}
```

## Publishing

Releases are driven by [Changesets](https://github.com/changesets/changesets). Versions
are decided in the PR, not at publish time.

```bash
# 1. On your feature branch, describe the change
pnpm changeset
#    → pick the packages, pick patch/minor/major, write a one-line summary
#    → commit the generated file in .changeset/

# 2. Open your PR as usual
```

npm publishing is **off by default**. The `Release` workflow has two publish jobs, a canary on
`staging` and a stable release on `main`. Each job runs only when the repository variable
`NPM_RELEASE_ENABLED` is set to `true`. Until you set it, merges and pushes do not publish anything.
Once it is set, the workflow versions and publishes the pending changesets on each push to the
matching branch. It needs no label.

## Preview releases

Every push to a branch and every pull request installs a preview tarball
via [pkg.pr.new](https://pkg.pr.new). The bot posts the install command
on each PR automatically — no secrets, no npm publish, no extra config.

```bash
# SDK
npm i https://pkg.pr.new/<owner>/<repo>/packages/sdk@<sha>

# CLI
npm i https://pkg.pr.new/<owner>/<repo>/apps/cli@<sha>
```

To enable PR comments, install the [pkg-pr-new GitHub App](https://github.com/apps/pkg-pr-new)
on the repository. The `preview.yml` workflow runs without it; it just
won't post comments.

### Required repository secrets

| Secret        | Required | Purpose                                                       |
| ------------- | -------- | ------------------------------------------------------------- |
| `NPM_TOKEN`   | No       | Only required if you opt out of npm Trusted Publishing (OIDC) |
| `TURBO_TOKEN` | No       | Turborepo remote cache token                                  |
| `TURBO_TEAM`  | No       | Turborepo remote cache team (a repo _variable_, not a secret) |

`GITHUB_TOKEN` is provided automatically.

## Documentation site

`apps/web` is a Fumadocs site. Write MDX in `content/docs/` and it appears in the sidebar
automatically — the file tree is the navigation.

```bash
pnpm --filter web dev     # http://localhost:3000
```

| Env var                    | Required | Purpose                                           |
| -------------------------- | -------- | ------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`      | No       | Canonical URL, used for OG images and metadata    |
| `NEXT_PUBLIC_FUMADOCS_URL` | No       | Override the docs base URL when hosted separately |

Copy `apps/web/.env.example` to `apps/web/.env.local` to start. Defaults work locally.

### Deploying

Point a Vercel project at this repo with **Root Directory** set to `apps/web`. Build and
install commands are detected. The `llms.txt` and `llms-full.txt` routes are generated at
build time, so LLM crawlers get your docs as plain text with no extra setup.

## Architecture notes

- **Two tsconfigs per SDK workspace, on purpose.** `tsconfig.json` is `noEmit` for your editor and `type-check`. `tsconfig.build.json` emits to `dist/` and excludes tests, so test files never reach the tarball.
- **`packages/core` is private.** Changesets ignores it, and it has no `publishConfig`. It re-exports the SDK-owned greeting contract for internal workspace consumers. Neither publishable package imports or bundles core. `pnpm setup` renames the private package to the SDK's scope (`<scope>/core`).
- **CLI keeps a public runtime dependency.** `apps/cli/tsup.config.ts` produces a single ESM entry at `dist/index.js`, with a shebang and declarations. The SDK remains an external package dependency, and the archive contains no core source or source maps. The bin field points at the built entry.
- **ESM only.** The SDK `exports` map declares `import` and `types`, with no CommonJS fallback. If you need CJS consumers, add a bundler — `tsc` alone won't produce a dual build.
- **`files`, not `.npmignore`.** Each workspace allowlists what ships. New files are excluded by default, which is the safe direction to be wrong in.
- **Turbo topological ordering.** `build` declares `dependsOn: ["^build"]`, so dependencies build before dependents. Add workspace deps freely; the order follows.
- **One lint config, one format config.** `.oxlintrc.json` and `.oxfmtrc.json` sit at the root. Each workspace lints against the root config, and Oxlint and Oxfmt are pinned in the `catalog` of `pnpm-workspace.yaml`.
- **Pre-commit runs lint and type-check.** Husky hook in `.husky/pre-commit`. Use `git commit --no-verify` to skip when you need to.

## Contributing

Open an issue to discuss larger changes. For typos, broken links, and small fixes, PRs are
welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow and commit conventions.

Using this template for your own project and hit a rough edge? [Open an issue here](https://github.com/deessejs/cli-template/issues) so the template improves for everyone.

## License

[MIT](./LICENSE).

## Support

- Issues: [github.com/deessejs/cli-template/issues](https://github.com/deessejs/cli-template/issues)
- Discussions: [github.com/deessejs/cli-template/discussions](https://github.com/deessejs/cli-template/discussions)
