// Loaded before every test file (see package.json "test").
// Keeps the test suite from sending telemetry to the production endpoint.
process.env.KODE_TELEMETRY_DISABLED = "1"
