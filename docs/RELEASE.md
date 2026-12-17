# Versioning and publishing EventStem

**0.4.0** is ready for local installation. The first public release of `eventstem` on npmjs.com requires npm authentication. Documentation deploys separately.

## SemVer

| Change | Command | Example |
| --- | --- | --- |
| Compatible bug fix | `npm run version:patch` | X.Y.Z → X.Y.(Z+1) |
| Compatible feature | `npm run version:minor` | X.Y.Z → X.(Y+1).0 |
| Breaking change | `npm run version:major` | X.Y.Z → (X+1).0.0 |

Reset lower components to zero when incrementing a major or minor version. Apply these rules even before 1.0. Decide on the first stable release separately. Documentation, CI and test changes alone require no bump.

The commands use npm version without the automatic Git tag. Postversion synchronizes package/lock, active manuals, assets and tarball paths in examples. Historical measurements and their packageVersion are saved. If the top CHANGELOG entry is still unreleased, the notes remain in it under the new version; otherwise, a new section is created that needs to be filled in.

`npm run check:version` checks the consistency of package.json/package-lock, the top version and CHANGELOG notes, and active documents. release CI additionally checks for the exact match of vX.Y.Z, checkout of this tag, clean working tree, and the affiliation of the main history commit. Verification of the version is included in the regular check/prepack.

## Preparation of the checked package

```sh
npm ci
npm run release:prepare
```

Runs `check:all` and `docs:check`, then writes `artifacts/eventstem-0.4.0.tgz` without publishing or tagging.

Add CHANGELOG notes, check diff, commit/push, and PR. Once the verified commit is merged into main, you can create and send the appropriate tag:

```sh
git tag v0.4.0
git push origin v0.4.0
```

Tag creation is an explicit release action; regular commit/push does not create a tag. Don't move the published tag. The first version of 0.4.0 combines the accumulated compatible capabilities; this is not a stable 1.0 announcement.

## First npm release

The unscoped name `eventstem` can be published by any npm account while available. GitHub and npm usernames may differ. Check the registry again before publishing.

Log in to an accessible account via interactive browser login; password, OTP and tokens are not transferred to the chat:

```sh
npm login --registry=https://registry.npmjs.org/ --auth-type=web
npm whoami --registry=https://registry.npmjs.org/
```

For the first publication from a local verified assembly:

```sh
npm publish ./artifacts/eventstem-0.4.0.tgz --registry=https://registry.npmjs.org/ --access public --ignore-scripts
npm run test:registry
```

Publish the verified output of `npm run release:prepare` and complete any npm 2FA prompt. If the version exists, run `npm run test:registry`. Release a new version if the artifacts differ.

## Subsequent releases via GitHub Actions

The `Publish npm package` workflow runs on a v* tag or manual dispatch with an existing tag. Three jobs build and check the tarball, publish that artifact and verify the installed version before creating a GitHub Release. Versions below 1.0 are marked as prereleases.

Preferred access is npm trusted publisher: configure in the existing npm package GitHub owner/repository, workflow `release.yml` and environment `npm`. Bootstrap requires the first published package. Workflow uses npm 11.6.2 and Node 24, OIDC id-token is issued only publish job. For the initial CI release, the secret NPM_TOKEN in environment npm is possible; the tokens are not stored in the repository. Without the trusted publisher or the current secret, workflow will not be able to publish.

If the version is already published, publish does not overwrite it. Verify is still mandatory: version comparison, runtime metadata, ESM/CJS /types / classic -file with verified build, consumer smoke and NodeNext -check. npm -network / authorization error is not treated as a free version.

Verification of the installation from the registry separately:

```sh
npm run build
npm run test:registry
```

It uses a temporary pure consumer and `npm install eventstem@0.4.0` from npmjs.com. Before the actual first release, this command is expected to end in error. Successful local packaging does not by itself confirm the existence of an npm release.

## What stays apart

The present SDK and the arrival of events in the analytics dashboards, Angular SSR/hydration, the final acceptance of the pilot and the first stable 1.0 are not confirmed by the publication of the package. [plan](../ROADMAP.md) and [pilot](SITE_PILOT.md).
