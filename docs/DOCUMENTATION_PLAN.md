# Structure of the documentation site

Date: October 24, 2026. The initial plan for stage 2 ROADMAP, updated after publication in stage 7. Here are the navigation, generator selection and assembly requirements; the actual acceptance is in [report](WEBSITE.md).

## Navigation and readiness

| Section | Contents | Status. |
| --- | --- | --- |
| Mainstream | Appointment, current version, inputs by task | [Ready Markdown.](index.md) |
| Beginning | Local installation, HTML, first callback | [Ready verifiable API - example](getting-started.md) |
| Model DOM | Root, nesting, off, overlapping, types | [Contract ready.](CONTRACT.md) |
| The configuration. | Settings tables and per-event/per-adapter mapping | [Handbook with working examples ready](CONFIGURATION.md) |
| Integration | Matrix and separate card on SDK/route | [Study](integrations/README.md) and [first-set](ADAPTERS.md); real SDK/panel separately |
| Several analysts | One collector, receivers, accounts and duplicates | [Configuration of multiple receivers and areas](CONFIGURATION.md) |
| Frameworks | Plain JS, React, Angular, SSR, portals | [Connection methods](CONNECTIONS.md) and [tested Angular AOT - an example](ANGULAR.md). SSR/hydration Angular not separately tested |
| API | Public Methods and JSDoc/TSDoc | [Handbook of neutral API](API.md), contract and package types |
| Playground | Event, sources and selected receivers | [Interactive example](PLAYGROUND.md) with library assembly and local receivers |
| Migration/release | Legacy and release restrictions | [Migration](MIGRATION.md), [release](RELEASE.md) |

Do not create empty pages with the status of "ready." Planned sections are shown in text, without broken links.

## Generator format and choice

Solution 7: VitePress 1.6.4, a separate `website` project with its own dependencies and an lock file. It saves a regular Markdown, gives sidebar, a table of contents and built-in local search without an external account. [Base path and static preview](https://vitepress.dev/guide/deploy) Starlight is also suitable, but requires an additional Astro/content structure; Markdown is the direct Markdown path chosen for existing manuals. docs sources remain the only editable manuals; the time tree for the generator and HTML are not included in the npm package.

Compulsory properties of the future assembly:

- Work in `/google-events/`, at the root of the domain and after renaming the repository through one base path.
- Build without access to analytical accounts, without downloading SDK and without sending documentation visits to work projects.
- Support direct URL partition and assets inside the subpath; internal links do not link to current owner.
- Separate preview PR, library verification, and site publishing. Documentation directory should not replace dist libraries or existing demos.
- Show API version and integration status. Old SDK recipes can't be automatically considered compatible with the new version.
- Verify local links and examples; for external sources, store the date of the study; the inaccessibility of an external site at CI should not make the library uninstallable.

docs is now included in the entire npm tarball, and the added pages are included in the package's composition check, and the redesign of the shipment is a separate solution if the research catalog becomes too large.

## Integration page template

Each card contains date, implementation status, SDK connection, event call, mapping, routing accounts, readiness/errors, automatic collection/duplicates, disabling/local testing, limitations and links.Facts from sources are separated from our adapter suggestions.Unverified limitations are explicitly flagged; quantitative limits are not carried over between SDK.

## Acceptance of publication at stage 7

The reader must retrieve the package, mark up the nested areas, send one action to the two services, and explain the result via inspect. The build contains navigation, search, API, and playground. [check-in](WEBSITE.md) This includes direct links, assets/anchors, sub-path transfer and mobile reading. Posted on October 24, 2026, public URL verified by Chromium in CI and Edge locally; stage 7 completed. npm publication and confirmation of analytics dashboards remain stage 8.
