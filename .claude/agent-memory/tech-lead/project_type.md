---
name: project_type
description: TypeScript CLI template for creating new CLI projects (with an optional companion SDK library)
type: project
---

This is a TypeScript CLI template used as a starting point when creating new TypeScript CLI projects. It also ships a publishable SDK library under `packages/sdk/` for code that's reusable outside the CLI itself.

**Why:** Provides a consistent foundation with best practices for new TypeScript CLI projects — Commander for the command surface, tsup for the binary bundle, Vitest for tests, Changesets for releases.

**How to apply:** When creating new CLI projects or reviewing TypeScript-related work, use this template as a reference for structure and conventions.