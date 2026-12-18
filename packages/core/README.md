# @template/core

Internal compatibility facade for `packages/sdk`. **Never published.** The
public SDK owns the greeting contract; this package re-exports it for code that
uses the private workspace API. Neither the SDK nor the CLI depends on this
package at runtime or embeds its source in a public archive.

Changes here do not go through Changesets and do not appear on npm.

## License

[MIT](../../LICENSE)
