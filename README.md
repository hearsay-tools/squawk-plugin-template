# Squawk plugin template

A small plugin for [Squawk](https://github.com/hearsay-tools/squawk) that builds, tests and releases itself. It adds a
**Notes** page to a project: you add a note, Squawk saves it with the project, and the page lists it. Make your own
repository from it, then change the example into your plugin.

[Write a Squawk plugin](https://github.com/hearsay-tools/squawk/blob/main/docs/plugin-guide.md) is the guide from this
template to a released plugin.

## First steps

You need Node.js 24.21 or later and Git. The template uses npm: `hsq plugins compat` works only with npm.

1. On GitHub, select **Use this template**. Then clone your repository.
2. Run the checks. They pass before you change a file:

   ```bash
   npm ci
   npm run check
   npx playwright install chromium
   npm run test:browser
   ```

3. Change these values:

   | Where | Value |
   | --- | --- |
   | `package.json` | `name`, `description` and `repository.url`. Keep the keyword `squawk-plugin`. Then run `npm install` to update `package-lock.json` |
   | `LICENSE` | The copyright line, or the whole license. For another license, change `license` in `package.json` too |
   | `src/index.ts` | The ids `notes`, the route and path `/notes`, the title and the label |
   | `src/notes.ts` | The id `notes`, the two routes `/notes` and the saved key `exampleNotes` |
   | `src/screen/index.tsx` | `route="notes"`, the request path `/notes` and the texts of the page |
   | `test/` | The same paths, key and texts, in all three tests |
   | `README.md` | This text |

   `git grep -n -i notes src test` lists each place in the code. Two plugins with the same id or route do not load
   together, so change them before you release.

4. Run `npm run check` and `npm run test:browser` again.
5. On GitHub, add the topic `squawk-plugin` to your repository. People find plugins by this topic and by the npm keyword.

The release workflow refuses to publish while `package.json` has the name of the template.

## Try it in your Squawk

```bash
npm run build
hsq plugins install .
```

Squawk shows the plugin and asks you to trust it: a plugin runs with all permissions of Squawk. Restart `hsq serve`, open
a project and select **Notes** in the **Ground** menu. A Squawk without that menu has **Notes** in the sidebar. After a
change, build again, run `hsq plugins update squawk-plugin-template` and restart.
`hsq plugins remove squawk-plugin-template` removes the plugin. The id is the package name without its scope.

## Change the example

[AGENTS.md](AGENTS.md) has the commands, the layout and the rules, for people and for agents.
[The plugin reference](https://github.com/hearsay-tools/squawk/blob/main/docs/plugins.md) lists what a plugin can add.

## Squawk versions

| Value in `package.json` | Meaning | Change it when |
| --- | --- | --- |
| `engines.squawk` | The Squawk versions that can load the plugin. Squawk refuses the plugin on each other version | You use a newer part of Squawk, or a Squawk version breaks the plugin |
| `devDependencies["@hearsay-tools/squawk"]` | The exact Squawk that builds and tests the plugin | You need a newer Squawk |

The workflow **Daily** tests the plugin with the newest `dev`, `nightly` and `latest` builds of Squawk. It skips a stable
version that has no test tools for plugins, and names that version in a notice. GitHub stops a daily run in a public
repository that had no activity for 60 days. You can start it again in the **Actions** tab.

To test another version yourself, then go back to the version of the lockfile:

```bash
npx hsq plugins compat --squawk nightly
npm ci
```

## Release

Do this once:

1. On GitHub, open **Settings → Environments** and add the environment `npm`. Add yourself as a required reviewer.
2. Publish a first version by hand, so that the package exists on npm: `npm run check && npm publish`.
3. On npm, open the settings of the package and add a **Trusted Publisher** for GitHub Actions: your repository, the
   workflow `release.yml` and the environment `npm`. Allow `npm publish`. A new one expires when you do not publish for
   2 days.

For each release:

1. Merge a change that sets the new version in `package.json` and `package-lock.json`
   (`npm version <version> --no-git-tag-version`).
2. Push the tag `v<version>` on that commit of `main`.
3. The workflow builds, tests and packs the plugin. Approve the environment `npm`. Then the workflow publishes that exact
   package. It needs no npm token.

Users install it with `hsq plugins install <package name>`.

## License

[MIT](LICENSE)
