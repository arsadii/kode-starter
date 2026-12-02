#!/usr/bin/env node

const [major] = process.versions.node.split(".").map(Number)

if (major < 22) {
  console.error("create-kode needs Node.js 22 or newer. You are on " + process.versions.node + ".")
  process.exit(1)
}

await import("../src/index.js")
