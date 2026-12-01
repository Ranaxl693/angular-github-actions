# Independently deployed UI runtime POC

Base: feature/no-external-actions. Angular 22 / Native Federation 22.2.2 / Nx 23.3.0.
The provider publishes the existing @workspace/lib-ui mapping; host and MFEs keep their TypeScript imports but declare the specifier external. lib-core stays unchanged. No new npm dependencies.

## Local proof (free)

1. npm ci
2. npm run build:pages
3. npm run preview:pages
4. Open http://127.0.0.1:4400/angular-github-actions/cit/ and navigate to both MFEs. Check the UI card and Network requests to remotes/ui-runtime.
5. Capture SHA256 hashes of host and both MFE JS files (excluding remotes/ui-runtime). Change only the Card background in libs/lib-ui/src/lib/card.ts.
6. npm run build:ui-runtime
7. npm run release:ui-runtime
8. Open a fresh browser context. Verify the changed card in host and both MFEs, and compare hashes.
9. Existing Playwright tests: npx playwright install chromium; npm run e2e (stop preview first or reuse it outside CI).

The initial full site build is required. The provider-only release command replaces just the local runtime directory. Existing PR CI still uses Nx affected for validation and can rebuild consumers because their source dependency remains. Do not remove real Nx dependencies merely to suppress validation. Provider-only production release policy, immutable version directories, cache busting and compatibility gates are subsequent work. The existing Pages assembly includes the new provider but a first deployment must contain all four projects. No environment is deployed by this POC commit. The local rollback is to stop serving, rename the active directory away and restore ui-runtime.previous.

A compatible implementation change is intended to work without rebuilding consumers; this is not guaranteed for input/output or public API changes. Treat Angular/compiler versions as aligned. Verify browser import map and network, not just visible styles.
