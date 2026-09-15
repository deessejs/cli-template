# @template/cli

Example TypeScript CLI from [cli-template](https://github.com/deessejs/cli-template).

Built with [Commander](https://github.com/tj/commander.js) and bundled with
[tsup](https://tsup.egoist.dev/). Ships as a single ESM file with a shebang,
so `npm install -g @template/cli` exposes the `template` binary on `$PATH`.

Replace this file with your own CLI documentation — npm renders it on the package page.

## Install

```bash
pnpm add @template/cli
# or run without installing:
npx @template/cli hello
```

## Usage

```bash
template hello                       # Prints "Hello, World!"
template greet David                 # Prints "Hello, David!"
template greet david --shout         # Prints "HELLO, DAVID!"
template greet David --prefix Hi    # Prints "Hi, David!"
template --help                      # Shows available commands
template --version                   # Shows the installed version
```

## Build

```bash
pnpm --filter @template/cli build
# Produces apps/cli/dist/index.js (with shebang) and apps/cli/dist/index.d.ts
```

## License

[MIT](./LICENSE)
