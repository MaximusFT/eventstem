# Repository guidelines

- Work, commit and push directly on `main` by default. Use a separate branch or pull request only when the user asks.
- Commit and push automatically after each completed and verified task, as requested on October 23, 2026. A specific request to skip either step takes precedence.
- Include only changes for the current task. Preserve unrelated work.
- Review the diff before committing. For runtime changes run `npm run check:all`. For external site integration run `npm run test:site` when a current export is available. A diff review is sufficient for documentation alone.
- Verify the push. Report the branch and short commit hash, or explain any blocked checks or push and what remains local.
- Never force push or rewrite other people's history.

## Versioning and releases

- Use MAJOR.MINOR.PATCH. Increment patch for fixes, minor for compatible features and major for breaking changes. Reset lower components to zero, including during 0.x development. Decide on stable 1.0 separately.
- For a completed behavior or API change, run the appropriate `npm run version:patch|minor|major` command and update CHANGELOG. Documentation, tests and CI alone need no version bump.
- Version commands do not create Git tags. A vX.Y.Z tag must match package.json and package-lock.json and point to a verified commit on main. Never modify a published version.
- Distinguish prepared packages from published releases. Verify the exact registry version with smoke and type tests. A local tarball alone cannot confirm publication.

## Architecture and documentation

- Follow ROADMAP.md. PROJECT_PLAN.md records the original audit and MVP history. Write documentation and examples in English.
- Keep the library framework-independent and usable on plain JavaScript sites. Separate reserved attributes from application fields.
- Separate validation, DOM traversal and collection, delivery, service adapters, diagnostics and legacy behavior. Give each service a module and share common algorithms.
- Document public APIs and nontrivial decisions with JSDoc or TSDoc. Explain contracts and rationale. This is the intended meaning of the user's “JDX” request.
- Collect context once for independently configured receivers by default. Check for overlaps between trackers and native or autocapture paths to avoid duplicate events.
