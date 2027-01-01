export const HELP = [
  "create-kode - scaffold a Kode starter",
  "",
  "Usage",
  "  create-kode [dir] [options]",
  "  create-kode telemetry status|enable|disable",
  "  pnpm create kode [dir] [options]",
  "  npm create kode [dir] -- [options]",
  "",
  "Options",
  "  -t, --template <id>   Skip the stack prompt (see --list)",
  "      --ref <git-ref>   Override the template ref (tag, branch or commit)",
  "      --from <dir>      Copy a local directory instead of fetching from GitHub (no telemetry)",
  "  -y, --yes             Accept every default; no prompts",
  "  -f, --force           Replace the target directory if it is not empty",
  "      --no-install      Skip dependency installation",
  "      --docker          Start the template database (MySQL or Postgres) with docker compose",
  "      --no-docker       No-op; docker is off by default (kept for compatibility)",
  "      --no-git          Skip git init and the initial commit",
  "      --no-telemetry    Disable anonymous telemetry for this run (also --telemetry=false)",
  "  -l, --list            List available templates",
  "  -v, --version         Print the version",
  "  -h, --help            Show this message",
  "",
  "Commands",
  "  telemetry status      Show telemetry status and its source",
  "  telemetry enable      Opt in to anonymous telemetry",
  "  telemetry disable     Opt out of anonymous telemetry",
  "",
  "Telemetry",
  "  create-kode sends one anonymous event per run. Never project names, paths,",
  "  env values, raw errors, or CLI arguments. Opt out with --no-telemetry,",
  "  DO_NOT_TRACK=1, KODE_TELEMETRY_DISABLED=1, or `create-kode telemetry disable`.",
  "  Docs: https://github.com/arsadii/kode-starter#telemetry",
  "",
  "Examples",
  "  pnpm create kode",
  "  pnpm create kode acme --template next-payload",
  "  pnpm create kode acme --template laravel-react --docker",
  "  npm create kode acme -- --template laravel-react",
  "  node bin/create-kode.js /tmp/acme --from ../starter --yes --no-docker",
].join("\n")

const BOOLEANS = ["install", "docker", "git", "telemetry"]

export function parseCliArgs(argv) {
  const flags = {
    template: undefined,
    ref: undefined,
    from: undefined,
    yes: false,
    force: false,
    list: false,
    help: false,
    version: false,
    install: true,
    docker: false,
    git: true,
    telemetry: true,
  }
  const positionals = []

  const valueFor = (arg, name, index) => {
    const eq = arg.indexOf("=")
    if (eq !== -1) return [arg.slice(eq + 1), index]
    const next = argv[index + 1]
    if (next === undefined || next.startsWith("-")) throw new Error("--" + name + " requires a value")
    return [next, index + 1]
  }

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]

    if (arg === "--") {
      positionals.push(...argv.slice(i + 1))
      break
    }
    if (arg === "-h" || arg === "--help") { flags.help = true; continue }
    if (arg === "-v" || arg === "--version") { flags.version = true; continue }
    if (arg === "-y" || arg === "--yes") { flags.yes = true; continue }
    if (arg === "-l" || arg === "--list") { flags.list = true; continue }
    if (arg === "-f" || arg === "--force") { flags.force = true; continue }

    if (arg === "-t" || arg === "--template" || arg.startsWith("--template=")) {
      const [value, next] = valueFor(arg, "template", i)
      flags.template = value
      i = next
      continue
    }
    if (arg === "--ref" || arg.startsWith("--ref=")) {
      const [value, next] = valueFor(arg, "ref", i)
      flags.ref = value
      i = next
      continue
    }
    if (arg === "--from" || arg.startsWith("--from=")) {
      const [value, next] = valueFor(arg, "from", i)
      flags.from = value
      i = next
      continue
    }

    const toggle = BOOLEANS.find((name) => arg === "--" + name || arg === "--no-" + name || arg === "--" + name + "=true" || arg === "--" + name + "=false")
    if (toggle) {
      if (arg === "--no-" + toggle || arg === "--" + toggle + "=false") flags[toggle] = false
      else flags[toggle] = true
      continue
    }

    if (arg.startsWith("-") && arg !== "-") throw new Error("Unknown option: " + arg)
    positionals.push(arg)
  }

  return { flags, positionals }
}
