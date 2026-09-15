# @template/core

Internal core library shared by `packages/sdk` and `apps/cli`. **Never published.**
This package holds logic that doesn't belong to either consumer-facing workspace:
the greeting formatting rules, validation, and other pure helpers.

Because this package is private, it lives inside the workspace and is consumed
via `workspace:*` references. Changes here don't go through Changesets and don't
appear on npm — only the SDK and the CLI do.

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
