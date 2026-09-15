---
'@template/sdk': minor
'@template/cli': minor
---

Introduce a shared `packages/core` workspace that holds logic reused by
both the SDK library and the CLI. `core` is a private workspace
(`private: true`, no `publishConfig`, ignored by Changesets) — only the
SDK and the CLI surface it.

`packages/sdk`'s `helloWorld` and `apps/cli`'s `greet` now both go
through `formatGreeting` from `@template/core`, so the two surfaces
stay byte-for-byte identical for the same input.
