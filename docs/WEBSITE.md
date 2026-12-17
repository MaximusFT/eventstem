# Building and verifying the documentation site

The [EventStem site](https://maximusft.github.io/eventstem/) uses VitePress 1.6.4. Edit guides in `docs` and theme code in `website`. Generated files are overwritten on build. The npm package is still a 0.4.0 candidate.

## Local launch

From the root of the repository:

```sh
npm ci
npm run docs:build
npm run docs:preview
```

Open up `http://127.0.0.1:5190/`. Build sets the generator dependencies through a separate website/package-lock.json, assembles JavaScript libraries for playground, and creates `website/.vitepress/dist`. . . It doesn't need SDK, analytics accounts, or Angular dependencies. Normal dist libraries and existing demos are saved.

For the path before assembly, set DOCS_BASE . PowerShell :

```powershell
$env:DOCS_BASE = '/my-project/'
npm run docs:build
npm run docs:preview
```

On POSIX: `DOCS_BASE=/my-project/ npm run docs:build`. Reassemble HTML after changing paths; preview reads base from build-info.json. Supports `/` and an absolute subpath of letters, numbers, `_`, `-` and `/` with the finishing slash. Domain and GitHub-owner are not sewn into navigation. URL contains `.html`: a static host must serve existing files directly.

## What's being tested

```sh
npm run docs:check
```

The command builds two options: `/` and `/relocated/project/`. Local links, anchors, and assets in HTML are checked; missing target or exit from base completes the verification by error. Browser checks require installed Edge on Windows or Chromium Playwright on Linux (`npx playwright install --with-deps chromium`). Direct open/reboot partition, search, display version, mobile menu and page width, collection/inspect/validation/mapping playground. External search and analytics services are not needed.

A separate workflow Documentation verifies the site on push in main and pull request. It does not run the publication. SDK library contracts checks remain mostly workflow; the relevance of external URL does not block local site build.

## Structure and portability

- docs is the canonical Markdown pages and the initial measurement data; these remain in npm tarball.
- website/.vitepress – configuration, theme and playground, a separate lock file is in website.
- website/content (including content/public) – Recreated copies of manuals, repository pages, and examples/ready-made JS; these cannot be manually edited.
- website/.vitepress/dist is a ready-made static site; dist-subpath is a second build only for port checking.

Root README, ROADMAP, and PROJECT_PLAN are also converted to pages, so historical relative references retain meaning. Links to examples of Angular/React lead to local text sources in assets. Site, generator cache, and dependencies are not added to the npm library package. Local search is included in the build, third-party fonts/CDN and analytical SDK are not connected.

## Preparation of the publication

When selecting GitHub Pages, specify base at the actual address: `/` for the root of the domain or `/<repository>/` for the project site. Repository transfer requires a new base and reassembly, without editing the original manuals. website/.vitepress/dist content can be hosted on another static host with the same base.

The publication is performed by a separate workflow `Publish documentation` (pages.yml): push in main or manual workflow_dispatch on default branch. First, the library/package and documentation are checked, then configure-pages receives base_path from the Pages settings and a separate build is performed for this address. pages rights: write/id-token : write is only available in deploy job with environment github-pages; PR does not run the deployment. Parallel publications are done in turn.

Pages → Source → GitHub Actions should be selected in the repository settings; enabling Pages requires owner/administrator rights. Workflow does not change the source of the publication and custom domain itself. After downloading the artifact, deploy-pages returns the actual page_url; verify job checks direct links, search, mobile menu, source and playground on it. [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [VitePress deploy and base](https://vitepress.dev/guide/deploy).

Re-check the published address in PowerShell:

```powershell
$env:DOCS_URL = 'https://your-host/your-project/'
npx playwright test --config playwright.docs.config.mjs
```

In this mode, the local server does not start. Until deploy is successful and the actual public URL is verified, the publication status is not considered confirmed.

## Acceptance of first publication

October 24, 2026: Pages is turned on in workflow mode, HTTPS enforced. [PR №1](https://github.com/MaximusFT/eventstem/pull/1) fused conventional merge to main, commit 8934f87. [First launch of publication](https://github.com/MaximusFT/eventstem/actions/runs/40095372492) Successfully completed build, deploy and verify.

The pre-merger checks were on Node 22/24: 74 tests, package types and clean installation, 17 common browser scripts and 3 Angular AOT/Router/lifecycle. The site was checked at the root and moved subpath: 6 browser scripts and 1,488 local links/assets/anchors in each build of this commit.

The actual public URL went through three scenarios: direct URL with a reboot and search in Russian/English, source download React, playground (sources, mapping, 0/false, validation and nested root), mobile reading and menu. Receiving Chromium in CI and re-Edge on the local machine. Branch protection settings have not changed. Real analytics dashboards and package publication are not confirmed by this report.
