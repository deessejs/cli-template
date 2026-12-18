# AGENTS.md

This file provides guidance to AI coding agents working within this codebase.

## Project Purpose

This is a **TypeScript CLI template**. Use this as a starting point when creating new TypeScript CLI projects (with an optional companion SDK library).

### Working with this Template

There are two ways to work with this project:

1. **Developing the template itself**: You are working directly on this repository to improve or maintain it.

2. **Using the template for a new project**: You have cloned this template to start a new project. If you encounter a bug, have an idea for a new feature, or notice something that should be fixed in the template, **create an issue on the template repository** (https://github.com/deessejs/cli-template/issues) so the template can be improved for everyone. Use the issue templates located in `.github/ISSUE_TEMPLATE/` when creating issues.

## Communication

- **Always communicate in English.** All explanations, comments, and documentation must be in English.

## Branching Strategy

This project follows the branching model: `main` <- `staging` <- `dev`

- **main**: Production-ready code. Contains the official release history. All developers push here.
- **staging**: Release candidate testing. Branches off `main` for a release.
- **dev**: Integration branch for in-progress work that hasn't been promoted to `main` yet.

The release engineer is responsible for managing the flow from `main` to `staging` and from `staging` to `main` (releases).

## Development

- **Commands**: the root scripts run through Turborepo. `pnpm lint`, `pnpm type-check`, `pnpm test:run`, `pnpm build`, and `pnpm format:check` cover the workspace.
- **Formatting and lint config**: Oxlint (`.oxlintrc.json`) and Oxfmt (`.oxfmtrc.json`) live at the root. `pnpm format` rewrites only the files Git reports as changed and skips deleted ones; `pnpm format:check` never writes. `pnpm lint:fixtures` checks that the Next.js lint rules still fire on known-bad fixtures under `scripts/lint-fixtures/`.
- **Pre-commit hook**: `.husky/pre-commit` runs `pnpm lint && pnpm turbo type-check`.
- **Changesets**: for a significant change, run `pnpm changeset` and commit the generated file with your code. Release mechanics are documented in `.changeset/README.md`.
- **Dependencies**: check for outdated packages with `pnpm outdated --recursive`. Update one package at a time, review major-version changelogs before upgrading, and commit before a bulk update.

## Sources

When you need current facts about a library, API, or tool, verify them against its official documentation or primary source rather than relying on memory. Use whatever search or fetch capability is available to you; no specific tool is required.
