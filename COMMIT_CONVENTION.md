# Commit convention

Every commit message starts with an icon (emoji), followed by a
[Conventional Commits](https://www.conventionalcommits.org/) header. The icon shows what kind of
change a commit is when you scan `git log` or the GitHub history. The type and scope keep the
message machine-readable.

```
<icon> <type>(<scope>): <subject>

<body: why the change was made, optional>

<footer: BREAKING CHANGE / issue refs, optional>
```

Example:

```
⚡️ perf(lib-ui-runtime): preload lib-ui components before first paint

Load the lib-ui remote entry alongside the other remotes and let each MFE declare the
components it renders, so routes never flash their fallbacks.
```

## Icons

| Icon | Type       | Use it for                                          |
| ---- | ---------- | --------------------------------------------------- |
| ✨   | `feat`     | A new feature                                       |
| 🐛   | `fix`      | A bug fix                                           |
| 🚑️   | `hotfix`   | An urgent production fix                            |
| ⚡️   | `perf`     | A performance improvement                           |
| ♻️   | `refactor` | A code change that neither fixes a bug nor adds a feature |
| 💄   | `style`    | UI or CSS changes (colors, spacing, layout)         |
| 🎨   | `format`   | Code formatting or structure only, no logic change  |
| ✅   | `test`     | Adding or updating tests                            |
| 📝   | `docs`     | Documentation                                       |
| 👷   | `ci`       | CI/CD pipelines (GitHub Actions, AKS deploy)        |
| 📦️   | `build`    | Build system, bundling or federation config         |
| ⬆️   | `deps`     | Upgrading dependencies                              |
| 🔧   | `chore`    | Config files and tooling (Nx, ESLint, tsconfig)     |
| 🔥   | `remove`   | Removing code or files                              |
| ⏪️   | `revert`   | Reverting an earlier commit                         |
| 🔒️   | `security` | Security fixes                                      |
| 🚀   | `release`  | Releases and version bumps                          |

## Scopes

Use the Nx project the change touches: `host`, `mfe1`, `mfe2`, `lib-ui-remote`,
`lib-ui-runtime`, `lib-core`. Use `nx` for workspace config, `ci` for workflows, and leave
the scope out when a change spans many projects.

## Rules

- One icon per commit. Pick the one that matches the main intent of the change.
- Subject: imperative mood ("add", not "added"), lowercase, no trailing period, at most ~72
  characters including the icon.
- A breaking change gets `!` after the scope and a `BREAKING CHANGE:` footer:
  `✨ feat(lib-ui-runtime)!: replace UI_REMOTE_LOADER with UiRemoteLoader.peek`.
- Write the emoji itself, not a `:shortcode:`. Git and the terminal show the character as is.

## Automatic icons

A `commit-msg` hook ([.githooks/commit-msg](.githooks/commit-msg)) adds the icon for you, so
`feat(host): add nav` is committed as `✨ feat(host): add nav`. It reads the Icons table above,
so adding a row there is all it takes to support a new type. Messages that already start with
an icon, merge commits and non-conventional messages are left unchanged.

`npm install` enables the hook (the `prepare` script sets `core.hooksPath` to `.githooks`).
To enable it without reinstalling, run `git config core.hooksPath .githooks`.
