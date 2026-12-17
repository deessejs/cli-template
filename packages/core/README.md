# @template/core

Internal core library shared by `packages/sdk` and `apps/cli`. **Never published.**
This package holds logic that doesn't belong to either consumer-facing workspace:
the greeting formatting rules, validation, and other pure helpers.

Because this package is private, it lives inside the workspace. The SDK consumes
it via a `workspace:*` reference. The CLI does not depend on it: its build inlines
this package's source into the CLI bundle (see `apps/cli/tsup.config.ts`), so the
published CLI never fetches core from a registry. Changes here don't go through
Changesets and don't appear on npm.

## Layout

```
.
├── src/              # Source
│   ├── greeting.ts   # formatGreeting
│   └── index.ts      # Public re-exports
├── tests/            # Vitest suites
├── tsconfig.json     # Editor / type-check config (noEmit, includes tests)
└── tsconfig.build.json  # Build config (emits dist/, excludes tests)
```

## License

[MIT](../../LICENSE)
