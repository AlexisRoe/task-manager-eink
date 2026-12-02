# Security Policy

## Reporting a vulnerability

Please report vulnerabilities privately via GitHub Security Advisories on this repository. Do not open public issues for security problems.

## Threat model summary

- All data stays on the device (IndexedDB). The app performs no network requests besides loading its own static assets.
- Persisted data is treated as untrusted and validated on load.
- A strict Content-Security-Policy (`public/_headers`) blocks third-party origins, inline scripts and `eval`.
- Dependencies are pinned, installed with `npm ci` and `ignore-scripts=true`, and audited in CI. Dependabot proposes updates weekly, after a 7-day cooldown.

## Automated checks

GitHub Actions are pinned to commit SHAs, run with least-privilege permissions and never persist checkout credentials. Each concern has its own workflow (ADR 0022):

| Workflow | What it checks | When |
|---|---|---|
| Security | Dependency review of new dependencies (fails on high severity), `npm audit` (high) and npm signature verification, gitleaks secret scan of the full git history, zizmor audit of the workflow files | Pull requests, pushes to `main`, weekly, manually |
| CodeQL | Static analysis of the shipped JavaScript/TypeScript code (`prototype/` excluded, ADR 0012) | Pull requests, pushes to `main`, weekly |
| Lint | Biome and the TypeScript type check | Pull requests, pushes to `main` |
| Test | Vitest with coverage thresholds | Pull requests, pushes to `main` |
| Build | Production build | Pull requests, pushes to `main` |

The manual Deploy workflow runs `npm run check` again, without a dependency cache, in the protected `production` environment. GitHub secret scanning with push protection is enabled as well. `.github/CODEOWNERS` assigns every file to the maintainer.
