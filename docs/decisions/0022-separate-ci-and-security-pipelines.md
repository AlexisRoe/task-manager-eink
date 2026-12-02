# 0022 Separate CI and security pipelines

## Status
Accepted. Replaces `pr.yml` from the CI/CD section of `PLAN.md`.

## Context
One `PR` workflow ran lint, typecheck, tests, build, the npm audit, dependency review and gitleaks. A failure only showed "PR" as red, the checks ran only on pull requests, nothing re-checked `main` when a new advisory was published, and the workflow files themselves were not audited.

## Decision
Each concern gets its own workflow, so every check is a separate status on the pull request:

| Workflow | Jobs | Runs on |
|---|---|---|
| `lint.yml` (Lint) | Biome, TypeScript | PRs, pushes to `main` |
| `test.yml` (Test) | Vitest with coverage thresholds | PRs, pushes to `main` |
| `build.yml` (Build) | Production build | PRs, pushes to `main` |
| `security.yml` (Security) | Dependency review (PRs only, fails on high), `npm audit` + `npm audit signatures`, gitleaks secret scan of the full history, zizmor audit of the GitHub Actions workflows | PRs, pushes to `main`, weekly, manual |
| `codeql.yml` (CodeQL) | Static analysis, `prototype/` excluded (ADR 0012) | PRs, pushes to `main`, weekly |

- zizmor is pinned to an exact version and fails on any finding. Its first run found that `deploy.yml` restored the shared npm cache before deploying (cache poisoning); the deploy job now installs without a cache.
- Dependabot waits 7 days before proposing a new release (`cooldown`), so a compromised version is usually withdrawn before it reaches a PR.
- `.github/CODEOWNERS` assigns every file to the maintainer.
- GitHub secret scanning with push protection stays on as a second line behind gitleaks.

## Consequences
Five workflows install dependencies separately, which costs a few extra CI minutes. A failing check names its concern directly, and the weekly Security run reports new advisories or leaked secrets on `main` without a pull request. Required status checks in the `main` ruleset can pick individual jobs. A manual deploy takes slightly longer because it no longer uses the npm cache.
