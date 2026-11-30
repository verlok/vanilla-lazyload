---
name: release
description: Guided interactive release workflow for vanilla-lazyload. Audits pending changes, checks dependencies, proposes a SemVer bump, runs lint/unit/build/Playwright checks, updates CHANGELOG.md, README.md, package.json, and package-lock.json, and tags/pushes vX.Y.Z on master to trigger the automated GitHub Actions release pipeline.
---

# Vanilla LazyLoad Release Skill

Use this skill whenever the user wants to prepare, verify, tag, and ship a new release of `vanilla-lazyload`.

## One-Time Setup Prerequisites (Check Before First Automated Release)

Before the first tag push triggers `.github/workflows/release.yml`, confirm these two repository settings have been configured once:
1. **npm Trusted Publishing (OIDC)**: On `npmjs.com` → `vanilla-lazyload` → *Settings / Publishing access*, add a Trusted Publisher for GitHub repository `verlok/vanilla-lazyload` with workflow filename `release.yml`. (No `NPM_TOKEN` secret or 2FA copy-paste is needed.)
2. **GitHub Pages via GitHub Actions**: In GitHub → *Settings → Pages → Build and deployment*, set **Source** to **GitHub Actions** (retiring manual `gh-pages` branch merges).

## Branching & Tagging Convention

- **Trunk-based on `master`**: Open a release PR into `master` (or commit directly to `master` if working solo), then push a `vX.Y.Z` annotated tag.
- **Tag format**: Always use `vX.Y.Z` (e.g. `v19.2.0`). Never rename or delete historical tags (`19.1.4`, etc.).

---

## Step-by-Step Release Runbook

### 1. Audit Workspace & Scope
1. Ensure you are on `master` (or branching from up-to-date `master`) with a clean working tree (`git status`).
2. Find the latest git tag (`git describe --tags --abbrev=0`) and list commits since that tag (`git log <last-tag>..HEAD --oneline`).
3. Review `todo.md` (and `docs/v20-plan.md` if applicable) with the user to confirm no pending items are meant for this release.

### 2. Dependency & Browserslist Check
1. Run `npm outdated` and `npx update-browserslist-db@latest`.
2. Show the user any outdated devDependencies; if approved, run `npm update` (and `npx playwright install` if `@playwright/test` was bumped).

### 3. Decide SemVer Version
1. Analyze the commit diff against `<last-tag>` to classify changes as **patch** (`X.Y.Z+1`), **minor** (`X.Y+1.0`), or **major** (`X+1.0.0`).
2. Propose the exact version `X.Y.Z` (and tag `vX.Y.Z`) and get explicit confirmation from the user.

### 4. Local Build, Lint, Tests & Optional Demo Spot-Check
1. Run the full suite:
   ```bash
   npm run test
   ```
   (`npm run lint && npm run test:unit && npm run build && npm run test:e2e`)
2. If anything fails, debug and fix iteratively (use `npm run dev` for watch mode if needed).
3. Offer to run a quick live demo spot-check via `npm run serve` + browser network inspection for any areas touched in this release, and ask if any extra unit or Playwright tests should be added first.

### 5. Update `README.md`, `UPGRADE.md` & `CHANGELOG.md`
1. Diff `src/` and `typings/lazyload.d.ts` against `<last-tag>`:
   - Verify any new/changed options, methods, or behaviors are documented in `README.md`.
   - For major releases, update `UPGRADE.md`.
2. Draft a new `#### X.Y.Z` section under the appropriate `## Version X` heading at the top of `CHANGELOG.md` and present it to the user for approval.

### 6. Bump All Version References Atomically
Update all 9 version locations to `X.Y.Z`:
1. Run `npm version X.Y.Z --no-git-tag-version` (updates `package.json` and `package-lock.json` cleanly).
2. Update all 5 occurrences in `README.md`:
   - `The latest, recommended version of LazyLoad is **X.Y.Z**.`
   - 3 occurrences of `vanilla-lazyload@X.Y.Z/dist/lazyload.min.js`
   - 1 occurrence of `vanilla-lazyload@X.Y.Z/+esm`
3. Check the minified gzipped size of `dist/lazyload.min.js` (`gzip -c dist/lazyload.min.js | wc -c`) and update `package.json` / `README.md` if the size changed meaningfully.
4. Verify via grep that no stale references to `<previous-version>` remain in `package.json`, `package-lock.json`, or `README.md`, and re-run `npm run lint && npm run test:unit && npm run build`.

### 7. Commit, Merge/Push & Tag
1. Commit the release prep changes (`Releasing X.Y.Z`) — either via a release PR into `master` or directly on `master`.
2. Once on `master`, create and push the tag:
   ```bash
   git tag -a "vX.Y.Z" -m "Release vX.Y.Z"
   git push origin master --tags
   ```

### 8. Monitor CI Release Pipeline & Post-Release Follow-Up
1. Watch `.github/workflows/release.yml` (`gh run watch` or GitHub Actions UI) and confirm all 4 jobs succeed:
   - `verify` (version consistency, lint, build, Vitest, 5-browser Playwright)
   - `publish-npm` (OIDC Trusted Publishing with provenance)
   - `github-release` (GitHub Release with `CHANGELOG.md` notes + `vanilla-lazyload-X.Y.Z-dist.zip`)
   - `deploy-pages` (Jekyll site + `demos/` + `dist/` deployed to GitHub Pages)
2. Provide the user with a concise release summary and remind them to optionally update the blog post `lazy-load-responsive-images-in-2020-srcset-sizes-picture-webp` if relevant.
