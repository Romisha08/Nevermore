// Runs cdp-shoot.mjs with extra Edge flags, e.g. --disable-webgl, to test the sea fallback.
// node .verify/cdp-flags.mjs "<edge flags>" <cdp-shoot args...>
process.env.CDP_EXTRA_FLAGS = process.argv[2]
process.argv.splice(2, 1)
await import('./cdp-shoot.mjs')
