# Angular Native Federation monorepo

Angular 22.2 applications orchestrated by Nx 23, with Native Federation 22.2.
The original Angular app is now the host in `apps/host`.

## Workspace layout

```text
apps/
  host/       Host, navigation, runtime federation manifest (port 4200)
  mfe1/       Products micro frontend (port 4201)
  mfe2/       Selection micro frontend (port 4202)
  lib-ui-remote/  Card and Button source, tests and Native Federation build (port 4203)
libs/
  lib-core/   Shared WorkspaceState service
  lib-ui-runtime/ Shared generic UI loader (no per-component wrappers)
  .../project.json    Each library and app owns its Nx targets
tools/
  federation.config.mjs   Common singleton/dependency-sharing configuration
  package-pages.mjs       Assemble the host and remote builds
  preview-pages.mjs       Local static preview under a Pages-style subfolder
e2e/                     Playwright federation smoke tests
```

The Nx projects have typecheck and lint targets. The apps and `lib-core` have
build and unit test targets.
Angular CLI's modern application builder and the existing Vitest setup are retained.
Nx invokes the Angular builders through `nx:run-commands`, schedules dependencies,
and caches successful tasks. No Nx Cloud account is required.

## Start all applications

Use Node.js **24.18.0**, pinned in `.nvmrc`:

```bash
nvm install
nvm use
npm ci
npm start
```

Open **http://localhost:4200**. The same command starts both MFEs and the UI remote.

| Application | Standalone URL        | Host route |
| ----------- | --------------------- | ---------- |
| Host        | http://localhost:4200 | `/`        |
| MFE 1       | http://localhost:4201 | `/mfe1`    |
| MFE 2       | http://localhost:4202 | `/mfe2`    |

The UI remote publishes its entry at **http://localhost:4203/remoteEntry.json**.
To start projects in separate terminals, run `npx nx serve <project>` for
`host`, `mfe1`, `mfe2`, or `lib-ui-remote`.

Select **MFE 1 · Products** and add an item. The host's counter updates.
Switch to **MFE 2 · Selection** to see the same count, then clear it.
State is shared within a host page and resets on refresh. Separately opened
standalone app pages have their own injectors and state.

## How Native Federation is connected

Each app has a `federation.config.mjs` and `tsconfig.federation.json`.
The remotes expose their standalone root component as `./Component`.
The host reads `apps/host/public/federation.manifest.json`, initializes the
federation runtime **before** importing Angular's `bootstrap.ts`, and passes
that runtime explicitly into its lazy route configuration.

The host and MFEs share Angular, RxJS, and a singleton `@workspace/lib-core`
mapping for `WorkspaceState`. The `lib-ui-remote` project owns `Card` and `Button`
in `apps/lib-ui-remote/src/lib/` and exposes them as `./Card` and `./Button` under
the federation name `lib-ui`. MFE1 uses `Button` for **Add item** and MFE2 uses
it for **Clear selection**.
The consumer apps share a singleton `lib-ui-runtime` adapter, which reads
`ui-federation.manifest.json` and keeps card content and button actions available
while the remote loads or is unavailable. The host passes its loader to the routed
MFEs. Standalone MFEs use their own copy of the UI manifest.

After the initial rollout, component edits under `apps/lib-ui-remote/src/lib/`
trigger only the `lib-ui-remote` build in affected CI. Refresh the page to load the
updated components. UI-only releases should preserve the exposure names and
component inputs that consumers use.

## Nx commands

```bash
npm run typecheck       # All projects, without emitting files
npm run lint            # TypeScript, external and inline Angular templates
npm run test:ci         # All five Vitest suites, no watch mode
npm run build           # Build libraries and the four production applications
npm run graph           # Interactive Nx project graph
npx nx build mfe1        # Build one remote and its library dependencies
npx nx test lib-core     # Test one library
npx nx affected -t lint,test,build --base=origin/develop
```

Nx caches builds, type checks, linting and tests in `.nx/cache` and invalidates
consumers when library inputs change. `host`, `mfe1`, and `mfe2` depend on
`lib-core` and `lib-ui-runtime`. A second unchanged build should report cache hits.
Serve targets are continuous and are not cached.

Production outputs are `dist/angular-github-actions/browser` for the host and
`dist/apps/<project>/browser` for each remote.
Development builds use `dist/dev/<app>` so live dev servers do not overwrite
production artifacts.

The host's existing `development`, `cit`, `dev` and `production` Angular
configurations remain in `angular.json`. Use an explicit project with Angular
CLI commands, for example `npx ng build host --configuration=cit`.

## GitHub Pages bundle and browser tests

```bash
npm run build:pages
npx playwright install chromium
npm run e2e
```

`build:pages` builds all four apps with `baseHref: './'`, then places the remotes
under the host output and writes relative runtime manifests:

```text
dist/angular-github-actions/browser/
  index.html
  remoteEntry.json
  federation.manifest.json
  ui-federation.manifest.json
  remotes/
    mfe1/remoteEntry.json
    mfe2/remoteEntry.json
    lib-ui/remoteEntry.json
```

`npm run e2e` starts a static preview automatically at
`http://127.0.0.1:4400/angular-github-actions/cit/`. It tests both remotes, shared
state across remote navigation, route refresh, standalone remote launches, and
fallback behavior when the UI remote is unavailable.
The test uses a real subfolder to catch base-path regressions.

If Google Chrome is already installed, `PLAYWRIGHT_CHANNEL=chrome npm run e2e`
can use it instead of downloading Chromium.

For an interactive preview, run `npm run preview:pages` after building.
Host routes use normal paths without a hash. The Pages packaging step creates
`mfe1/index.html` and `mfe2/index.html` with a parent-relative base path so direct
links and refreshes also work on static hosting. Add matching route entry files
when introducing new host routes.
The relative manifest and asset paths work inside the existing environment folders.
Environment folder selection does not rebuild or change the runtime manifest.
To deploy remotes separately later, replace their URLs in the deployed
`federation.manifest.json` and configure CORS on the remote servers.

## Existing GitHub Actions integration

The `.github/workflows/nx-multi-runner-ci.yml` runners compare the PR event's base
SHA with its checked-out merge SHA (`github.sha`). Both references are fixed for
the run. Each runner logs the expanded command and affected project names:

```bash
npx nx show projects --affected --base="$NX_BASE" --head="$NX_HEAD" --json
```

Typecheck, lint, test and build use `nx affected` with that same pair. Build runs
with `--configuration=pages` and normal Nx local caching; there is no prior-run artifact lookup,
download, commit comparison or application-output reuse in the build job.
`tools/package-affected-pages.mjs` packages only applications in the printed Nx
list. If no applications are affected, publishing and deployment are skipped.
The staging and validated artifacts only transfer **this run's** outputs between
runners; they are not a cache.

Deployments replace affected applications in the selected environment and retain
its other applications from the existing `gh-pages` site. Host updates recreate
the clean-route entry pages and relative federation manifests. The first
runtime UI rollout in each environment deploys the host, both MFEs, and
`lib-ui-remote` together. A subsequent UI-only artifact updates `remotes/lib-ui/`
in that environment.
