---
'@template/cli': patch
'@template/sdk': patch
---

Make the SDK the public runtime contract for the CLI so neither published package depends on or embeds the private core.
