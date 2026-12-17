# Development Plan: Universal Analytics and Online Documentation

Date: October 24, 2026, based on a refined idea by Maxim.

This is the actual plan for the next cycle of work. The old audit and the history of MVP remain in PROJECT_PLAN.md. The following paragraphs are a plan, not a promise of an already implemented API; the completed steps are marked in status. The implementation takes place in separate steps.

Status as of October 24, 2026: Stages 1-6 completed, Phase 7 documentation [published](https://maximusft.github.io/eventstem/)There is. [contract](docs/CONTRACT.md), [study](docs/integrations/README.md), [architecture](docs/ARCHITECTURE.md), [configuration](docs/CONFIGURATION.md), [GA4/GTM/Umami adapters](docs/ADAPTERS.md), [connection](docs/CONNECTIONS.md), [Angular AOT/Router](docs/ANGULAR.md) and [measurement](docs/PERFORMANCE.md). Passed 74 tests, 17 general and 3 Angular browser scripts, types and clean installation of the ESM/CJS/NodeNext/IIFE package.The site is verified at the root/subway and on the actual public URL; [report](docs/WEBSITE.md). SDK checks are used by shell clients: real SDK versions and panel arrivals remain pilot/stage 8 acceptances. npm package has not yet been published.

## 1 What the user should receive

The user connects the library to the site, sets the minimum configuration, selects the receivers, and marks the context and actions in DOM. The library collects the neutral event and sends it to the selected analytical systems through adapters.

The library is written in TypeScript and delivers JavaScript. You don't need TypeScript to use it. The core is independent of React, Angular, or any other UI framework; their lifecycle features are shown in integration examples. Applicability to a particular framework is confirmed by a working example, not just a declaration of independence.

Inheritance means traversaling the action upwards through its ancestors, not scanning the entire document or adjacent branches. The nearest field value wins. The nearest root stops the traversal and gives away its own data; the external root doesn't add context to the nested area. The tuned tracker root further limits the traversal. The other inheritance between the areas, if necessary, is projected as an explicit setting.

`hierarchy`, `level`, `position`, `product_id` and similar business fields are not mandatory core concepts. Only service concepts are required: action, trigger, boundary, decoupling. The user defines the vocabulary of data and events; the adapter knows the requirements of a particular service.

## 2 What is and what is not.

| Area. | Current status | Next job. |
| --- | --- | --- |
| Neutral contract | `name`, `trigger`, `properties`; types and validation | Clarify the rules of expansion and mapping |
| DOM - context | Root, nearest-wins, off, inspect, capture, dynamic DOM | Explain nested areas and highlight modules |
| Setting up | General/per-event schema, alias attributes, filter/transform | Agree on a common configuration model and mapping on the service |
| Receivers | dataLayer and callback in the same file | Separate adapters and integration catalog |
| Copies | Independent `createTracker`, several receivers | Describe routing, multiple accounts and protection against duplicates |
| Connection. | ESM/CommonJS and Types; Imports Safe Without DOM | Conventional script without a bundler, checking supplied examples |
| Documentation. | README and Markdown - Guidelines | Static documentation site in this repository |
| Umami | Adapter on a personal website, outside the library | Check portability and formalize as integration |

The readiness of MVP does not mean that all new requirements are ready; the existing public exports and legacy behaviors are either retained during reorganization or explicitly described as migration.

## Procedure of work

### Stage 1: Set the contract and limits of responsibility

- Describe by examples the usual area nested by root, root in action, field overlap, and off.
- Fix the difference between the click-in-intention and the confirmed result of the transaction, manual snapshot and current DOM.
- Separate collection configuration, field schema, routing, and service adapter.
- Identify which unknown fields are being collected now, and choose an explicit policy: all marked fields or only allowed by the schematic. Changing silence requires migration.
- Describe guarantees: isolation of instances/receivers, errors, flush, repeated start, capture/bubble, stopPropagation, SSR.

The result: a short contract specification and a table of behavior with expected events. Criterion: payload can be predicted from the specification without reading the source.

### Stage 2: Design documentation and study of integrations

Documentation and research work in one coherent cycle: first, the structure of the manuals and the template of the service card, then the facts necessary for architectural decisions.

For the study, take candidates: GA4 directly, GTM/dataLayer as a separate delivery method, Umami, Plausible, PostHog, Matomo, Mixpanel and Amplitude. This is a starting list for comparison, rather than a promise to support all services in the first release. First, check Google and Umami in detail as current integration scenarios; then prioritize the others based on the results of the study.

For each candidate, collect a separate card from the official documentation with the date of verification and exact references:

- Connect via script and package; who downloads SDK and who owns it.
- custom event call, payload form, valid types, name and parameter limitations.
- Event name, properties, special fields and mapping rules.
- Initialization, late boot, call result, error, queue features of the SDK itself.
- Automatic pageviews/autocapture and interaction with declarative markup: where duplicates are possible.
- Multiple sites/projects/accounts: individual client or global singleton, address the receiver.
- Sending permission settings, opt-out, local development and testing.
- The difference between calling SDK, sending a request, and confirming reception in the panel.

The resulting matrix should highlight the common features and features of services: not count the Google Tag Manager as analytical storage, and the arbitrary push in dataLayer as ready-made delivery in GA4. Not promise a universal “two actions and ready” before checking the SDK.

The result: documentation site structure, service matrix, and agreed first set of adapters. Criterion: each adapter selected knows the connection, event API, settings, and limitations.

### Stage 3: Divide the architecture into modules

The proposed device of a single package, without premature monorepo:

```text
src/
  core/event contract, schema, validation, general configuration
  dom / Ancestral Path, Boundaries, Field Collection, DOM - Listeners
  delivery / Receiver contracts, routing, isolation, errors, flush
  adapters / a separate module for each service / delivery method
  debug / Collect inspect explanations and field sources
  legacy/Historic Google Markup and Compatible API
  tracker.ts instance assembly and public life cycle
  index.ts public exports
```

It's a target boundary of responsibility, not a requirement to create a file for every small function, first migrate existing code with behavioral preservation, then add features.

- `core` does not refer to DOM and SDK; `dom` does not know service names.
- `delivery` is dependent on the receiver’s contract, not on the adapter implementations.
- Each service isolates its payload, SDK client, features and tests. General traversal/validation/delivery is not copied into adapters.
- Business-specific chains like hierarchy remain in legacy, or an explicit user transformation.
- Dependencies are aimed at shared contracts; a public factory connects modules; don't make a universal `utils`, where all domains are mixed.
- JSDoc/TSDoc documents public functions, settings, return values, errors, and non-trivial decisions. Short internal comments explain the cause rather than repeating the code. The "JDX notation" from the query is currently treated as JSDoc/TSDoc.

Result: reorganized code with the old exports. Criterion: existing checks and checks of the installed package pass; SDK imports do not fall into core/DOM.

### Step 4: Configure configuration, mapping and instances

The user configuration should have clear independent parts:

| Part part | Responsibility |
| --- | --- |
| Collection | Root, service markup, triggers, automatic/manual mode, capture |
| Schema | User fields, source attributes, types, mandatory |
| General normalization | Transformation of a neutral event, if necessary |
| Routing | What events are going on for which named receivers |
| adapter | Client/service project, event name and properties mapping, special fields |

You need to prioritize the general/per-event schema and general/individual transformations, the behavior of the missed/non-valid field, name collisions. Separately describe the flat core properties and the possible ecommerce nested adapter structure. Do not add an arbitrary mapping language until a simple setting object and the transform function solve the problem.

The main scenario of several analysts:

```text
One DOM - Action → One Context Collection → Neutral Event
                                           → instance of Google adapter
                                          A copy of another adapter
```

Each receiver has its own name, configuration, filter, and mapping; the receivers do not change each other’s data; support for multiple accounts of one service depends on the capabilities of its SDK and is reflected in the integration card.

Independent tracker instances are saved for different areas and independent life cycles. If their roots cross, it can give a resending: the documentation must explain it directly. Do not introduce a hidden global suppression of "same" events: repeat clicks can be a legitimate action. First eliminate listener duplicates, repeated SDK/native tags and erroneous routing.

`inspect` should explain the collected fields, the selected receivers and the reasons for the skip/error. If you add preview converted payload, separately decide the purity of transform: the current inspect does not cause it. The choice of the receiver does not mean confirmation of delivery.

The result: approved configuration examples for one service, two services, and two isolated areas, Criterion: one click is sent exactly once to each selected receiver, including start reruns and unmounting.

### Step 5: Implement the first set of adapters

- Separately design callback and dataLayer; then adapters from the confirmed set of step 2.
- For Google, clearly separate the direct SDK call GA4 and the route through GTM.
- Umami from the pilot to use as a verifiable source example; domain settings and event names of the personal site do not transfer to the universal adapter.
- Auto boot SDK, if necessary, should be a separate distinct possibility, not a side effect of import.
- Document the behavior of unloaded SDK, error, disabling sending and cleaning instance. Do not promise delivery after leaving the page without checking the specific SDK.
- Verify that the unused service does not require its SDK and setup and does not create listeners.

The result is that each adapter has a file, settings, example, and contract tests. Criterion: the common scenario of two services passes when one of them succeeds, disables, and fails; tests do not send events to working statistics.

### Step 6: Prepare the means of connection

- Finished: npm ESM, CommonJS and type declarations with clean installation check; IIFE is also checked from installed tarball.
- Ready: JavaScript-module in the browser is a stand-alone example without TypeScript and UI-framework.
- Finished: Normal script without a bundler — `dist/track-events.global.js`, global API TrackEvents, connection order and initialization in docs/CONNECTIONS.md. Files are checked without Vite.
- Ready: HTML/script/ESM and React StrictMode, dynamic elements; Angular 21 production AOT from installed tarball, directive after render, DestroyRef, deletion/creation root, real Router and browser back. Angular SSR/hydration and RouteReuseStrategy are not separately confirmed. Angular scripts enter `npm run check:all` via `npm run test:angular`.
- Finished: build sizes and cost trackElement on normal/deep DOM; script `npm run measure`, terms and source series in docs/PERFORMANCE.md and docs/benchmarks/browser.json.
- Finished: assets versioning and portable relative/proper URL in docs/CONNECTIONS.md. Public CDN is not declared.

Result: Minimum reproducible examples for each claimed method. Criterion: the user connects according to the instructions without editing the library source.

### Step 7: Collect and publish the documentation website

Ready: VitePress 1.6.4 in a separate website project; Markdown guides, API directory, sidebar / table of contents, local search and playground from the finished JS. `npm run docs:check` checks builds `/` and `/relocated/project/`, local links/anchors/assets and browser scripts. Verification CI documentation separated from pages.yml with build/deploy/verify and base from Pages. [Public website](https://maximusft.github.io/eventstem/) deployed and verified on October 24, 2026; search, direct links, mobile menu and playground received Chromium/Edge. README shortened to entry point. Step 7 completed; [report and launch](docs/WEBSITE.md).

The proposed format is Markdown in this repository, from which the static documentation site is assembled. GitHub Pages is the original location; the documentation should remain portable to another domain / repository. The generator should select after the content structure by ease of assembly, navigation, search, processing base path and dependency size.

Site structure:

1. Introduction: The task of the library, a short example, and the final event.
2. Quick start: The usual script, JS module, and npm.
3. Model DOM: root, nested areas, overlaps, traversal stop, off.
4. Configuration and mapping: from minimum settings to per-event/per-service.
5. Integrations: a separate service page, SDK requirements, and a ready-made example.
6. Multiple analysts: routing, instances, accounts, double prevention.
7. React/Angular/plain HTML and limitations portals, Shadow DOM, iframe, SSR.
8. API: lifecycle, track/trackElement, inspect, flush, errors.
9. Debugging and playground: Event, field sources, receivers, and send result.
10. Migration with legacy, compatibility and documentation version.

README becomes a short entry point with relevant links. The public API is described in agreement with JSDoc/TSDoc; examples should not differ from runtime. Use English for all documentation, examples and UI text.

Deployment is a separate workflow from library checks. Think about publishing from the GitHub Pages subpath, direct links to pages, local build, and porting without a domain. Don't overwrite demo/playground with a randomly selected output directory.

Result: published documentation with navigation, search and examples. Criterion: the new user goes the way “connect → mark up nested areas → configure two services → explain the result through inspect” only by documentation; no broken links and broken examples.

### Phase 8: Confirm the pilot and release readiness

Name agreed: EventStem, `eventstem` package, `MaximusFT/eventstem` repository, public npmjs.com without the previous scope. SemVer entered with patch/minor/major commands; version 0.4.0 prepared, installation tarball and release guards checked automatically. The first npm release awaits entry to the available npm account. Once published, installation of the exact version from the registry is required; pilot of the real SDK / panels remains a separate acceptance.

- Verify selected services on a separate application, then confirm events in their test projects/panels when accounts and access are available.
- For ma-x.im, distinguish between SDK’s already proven local calls and data validation in a real dashboard; the latter is not inferred from a successful mock test.
- Coordinate the name of the library, the registry and migration; transfer the repository to perform a separate action, without blocking the current documentation.
- Release a verified package and synchronized documentation; save a specific version of the examples.

The result: a reproducible pilot report and a list of remaining limitations. Criterion: collection, routing, real delivery, and connection instructions checked; unconfirmed integrations not marked with supported ones.

## 4. How do we execute the plan?

- Going in stages: contract → documentation structure / research → modules → configuration → adapters → delivery → online documentation → release.
- Tests are added as behavior changes and adapters change, not at the end. For reorganization, we use existing regression checks; for SDK, we use dummy clients and separate delivery confirmation.
- After each completed and verified change, update the status of the plan, make commit and push according to the operating rules of the repository.
- Decisions affecting the public API are first fixed with a short specification with examples, and we don't add big "future" settings without a use case.

The immediate action is stage 8: select available pilot analytics test projects, check the real SDK and the arrival of events in the panel, then agree on the name/register and release of the package. Site publication is confirmed in docs/WEBSITE.md. Adapters are described in docs/ADAPTERS.md; contract - docs/CONTRACT.md; study - docs/integrations/README.md; architecture - docs/ARCHITECTURE.md; configurations - docs/CONFIGURATION.md.
