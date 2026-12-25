# AGENTS.md

This repository is a plugin for [Squawk](https://github.com/hearsay-tools/squawk). Squawk loads the built files in `dist/`.

## Commands

| Command | Does |
| --- | --- |
| `npm ci` | Installs the tools, Squawk included |
| `npm run build` | Writes `dist/` |
| `npm run typecheck` | Checks the types of the source and the tests |
| `npm test` | Builds, then runs the server and screen tests |
| `npm run check:package` | Names each file that breaks a rule of a plugin package. Build first |
| `npm run check` | Runs types, build, server and screen tests, and the package check |
| `npx playwright install chromium` | Installs the browser. Necessary once, before the browser test |
| `npm run test:browser` | Builds, then uses the installed plugin in a real cockpit |
| `npx hsq plugins compat --squawk nightly` | Builds and runs all tests with another Squawk. Run `npm ci` after it |

A change is done when `npm run check` and `npm run test:browser` pass.

## Layout

- `src/index.ts`: registers each part of the plugin.
- `src/notes.ts`: the server route and the saved data.
- `src/screen/index.tsx`: the page, for the browser. Styles are Tailwind classes with the cockpit's theme.
- `src/constants.ts`: values that the server and the page share.
- `test/*.test.ts`: server tests. `test/*.test.tsx`: screen tests. `test/browser/`: browser tests.

The tests import the built files, as `plugin/<module>.js` and `plugin/screen.mjs`. So they test the files that a user
installs.

## Rules

- Import only the [stable entries](https://github.com/hearsay-tools/squawk/blob/main/docs/plugins.md#stable-and-unstable-entries)
  of Squawk. An unstable entry can change in each release, and `check:package` refuses it.
- Keep `@hearsay-tools/squawk` in `devDependencies`. The running Squawk supplies it to the plugin.
- Libraries: the build puts a library of the page into `dist/screen.mjs`, so a development dependency is enough. Squawk runs
  no `npm install`, so list a library of the server in `dependencies` and in `bundleDependencies`.
- From `src/screen/`, import values only from `src/constants.ts` and types from any server file.
- `react`, `react-dom`, `react-router` and `@tanstack/react-query` must fit the cockpit. When one does not,
  `check:package` names it and prints the command that installs the correct version.
- Use ids, routes and saved keys that no other plugin uses.
- Do not rename a saved key after a release. The notes of users are under it.
- In a browser test, use your own page. The labels of the cockpit can change in each release.
- In a Squawk task, test with `npm run test:browser`. Squawk refuses `hsq plugins install` there.
- Pin each GitHub Action to a full commit SHA, with the version in a comment.
- Keep the file name `release.yml` and the environment `npm`. npm trusts exactly these two.

## Reference

- [Write a Squawk plugin](https://github.com/hearsay-tools/squawk/blob/main/docs/plugin-guide.md): the guide, from this
  template to a released plugin.
- [Plugin reference](https://github.com/hearsay-tools/squawk/blob/main/docs/plugins.md): what a plugin can register.
- [Exports of the stable entries](https://github.com/hearsay-tools/squawk/blob/main/docs/plugin-entries.md): what a
  plugin can import.
- [Test a plugin package](https://github.com/hearsay-tools/squawk/blob/main/docs/plugins.md#test-a-plugin-package): the
  test host, the test cockpit and the browser test kit.
