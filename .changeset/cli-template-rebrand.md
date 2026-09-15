---
'@template/sdk': minor
'@template/cli': minor
---

Rebrand the template from `package-template` to `cli-template`, rename
`packages/example` to `packages/sdk`, and add a publishable CLI workspace
at `apps/cli/` (Commander-based, bundled with tsup). The `pnpm setup`
script now rewrites both the SDK and the CLI names plus the CLI binary
name in one pass; the release and preview workflows publish two tarballs
(canary + stable) instead of one.
