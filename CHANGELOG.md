# Changelog

## 0.4.0 — unreleased

- Renamed the project to EventStem and prepared the unscoped `eventstem` package for npmjs.com. Version scripts keep package metadata, release notes and documentation in sync.
- Added a release workflow that verifies the tarball before publishing and tests the exact version installed from npm. Only the publish job receives npm publishing permissions.

- Separate documentation publication in GitHub Pages: base path from the Pages settings, verified artifact and browser acceptance of public URL after deploy.

- Translated the repository, documentation, search interface, playground and framework demos into English. Browser tests cover English navigation and labels.

- The standalone Angular 21 AOT is an example from the installed tarball: Lifecycle Directive, Dynamic Fields/Buttons, Router and listener cleansing; browser scripts are added to check:all.

- Browser IIFE with global TrackEvents; standalone HTML/JS examples of classic script and ESM, check ready-made assets without Vite, size measurement and context gathering.

- Separate neutral GA4, GTM, and Umami receivers: SDK-transmitted clients, address sending, mapping, payload checks, and isolated errors; SDK-contract tests without actual sending.

- Configuration and executables JavaScript are examples of multiple receivers/regions; blocking ambiguous-field for attribute collisions of a single element.
- Neutral `createTracker`: data-track markup, schema/events, typing and validation.
- Inspect with field origins, overlaps, boundaries, issues and receiver selection.
- Start/stop/destroy, automatic click/change/submit and manual track/trackElement.
- Set up capture to collect context before elements are removed by interface handlers; the surfacing phase remains the default value.
- Receivers dataLayer/callback: filters, transform, data isolation, onError and flush.
- legacy fixes: borders, empty root attributes, normalization, re-initialization, input events, immediate button sending.
- Corrected packing of ESM/CommonJS and NodeNext types; checking installed tarball.
- HTML and React StrictMode demos, DOM and real browser checks, CI and migration documentation.

The name of the package and default legacy-export are saved. The behavioral differences are described in docs/MIGRATION.md. This version has not yet been published.
