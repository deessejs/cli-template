# @deessejs/cli

Example TypeScript CLI from [cli-template](https://github.com/deessejs/cli-template).

Built with [Commander](https://github.com/tj/commander.js) and bundled with
[tsup](https://tsup.egoist.dev/). Ships as a single ESM file with a shebang,
so `npm install -g @deessejs/cli` exposes the `deessejs` binary on `$PATH`.

Replace this file with your own CLI documentation — npm renders it on the package page.

## Install

```bash
pnpm add @deessejs/cli
# or run without installing:
npx @deessejs/cli hello
```

## Usage

```bash
deessejs hello                       # Prints "Hello, World!"
deessejs greet David                 # Prints "Hello, David!"
deessejs greet david --shout         # Prints "HELLO, DAVID!"
deessejs greet David --prefix Hi    # Prints "Hi, David!"
deessejs --help                      # Shows available commands
deessejs --version                   # Shows the installed version
```

## Build

```bash
pnpm --filter @deessejs/cli build
# Produces apps/cli/dist/index.js (with shebang) and apps/cli/dist/index.d.ts
```

## License

[MIT](./LICENSE)
