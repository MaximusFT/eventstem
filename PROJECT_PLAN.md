# Development plan for the library of events

The current plan of the next cycle of October 24, 2026: [ROADMAP.md](ROADMAP.md). It includes universal adapters, configuration, architectural modules, and online documentation.This document preserves the original audit and history of MVP; the statuses below refer to the specified date.

Analysis date: October 2, 2026.

Status as of October 4, 2026:

- Contract – ready for MVP: data-track markup and neutral event name/trigger/properties; legacy left separately.
- Collector – ready: single boundaries, inheritance, common and per-event schema, string/number/boolean, mandatory fields and inspect with sources/overlaps.
- Life cycle – ready: start/stop/destroy, manual track/trackElement, repeat start without duplicates, dynamic DOM, explicit click/change/submit and opt-in capture to React handlers.
- Receivers – Ready: dataLayer and callback, filters, transform, isolation, error handling, and flush; common mechanisms are used by both API.
- Package - prepared as local 0.3.0:ESM/CommonJS/NodeNext, clean installation tarball, LICENSE, changelog, migration and CI.
- Verifications include 46 Node/jsdom scripts, 13 demo scripts, and 11 separate Next.js site scenarios in real Edge, including SDK contract Umami, late loading, failure to send, and contact protection against duplicates.
- The pilot is a local store and integration into ma-x.im-v3 is ready. The static export of the site created 316 pages; the actions are transmitted to dataLayer and the adapter of the existing Umami SDK. Localhost is excluded from Umami. Once published, you need to confirm the data reception in the panel and measure the benefit: docs/SITE_PILOT.md.
- Public Release – Materials prepared and package verification; the selection of the final name/registrar, the actual publication and the external pilot remain separate activities.

The sections below preserve the initial audit and the full development plan. Current rules and examples of receiver connectivity are in README.

## 1. What we're building.

A library of declarative events with context inheritance from DOM. Product data is marked on a card, location on a nested block, action on a button, and when you interact, the library collects a single event and transmits it to connected receivers.

The exact wording of the mechanism: ancestor traversal and context inheritance. This is a separate algorithm from the surfacing of a browser event: surfacing helps intercept the interaction, and traversaling collects data.

The main value of the product is to eliminate the transfer of analytical parameters through the chain of components and duplication of data on each button.

Positioning: "Train context once. Embedded actions use it automatically. Connect analytics through adapters."

In the first version, the target environment is the browser DOM, regardless of the UI framework. Applicability in WebView and Chromium applications should be checked separately. Native interfaces without DOM require a different source of context; this is a future possibility, not the promise of the first version.

## 2. What's already there.

- `src/main.ts`: delegate `click`, `keydown`, and `focusout` to `document`, search for the tagged area, collect fields, and send to `dataLayer`.
- `findInParents()`: Collecting individual fields into chains of `section > component > element`.
- `findClosest()`: Getting the nearest value of the individual fields.
- Customizable `map` and `tags`, a separate set of ecommerce attributes, debugging output.
- TypeScript, build Rollup and GitHub Actions.

It's the working basis for a particular markup scheme, and it's primarily a single contract that separates it from the universal library, not the number of integrations.

## 3. Results of the technical audit

| Priority | Observation | What is required |
| --- | --- | --- |
| P0 | `findClosest()` doesn't get the region boundary. Ecommerce and a portion of GTM fields can be inherited above it. User `tags` can only be read from the element. | There is a single boundary and a single boundary for all fields. |
| P0 | `findInParents()` checks for `getAttribute()`. An empty `*-root=""` from the demo doesn't stop the traversal. | Check the presence of the boundary through `hasAttribute()` and include its own data. |
| P0 | `getParentElement()` returns `Document` or `ShadowRoot`, but the calling code refers to them as elements. `@ts-ignore` protects the type discrepancies. | Correct path of nodes, type check and guaranteed completion of the traversal. |
| P0 | `main` in `package.json` indicates `dist/app.js`, and Rollup creates `dist/index.js`. | Correct entry points and check the installation of the assembled package. |
| P1 | Each `init()` registers three more anonymous handlers. No cleanup; the singleton settings accumulate. | Independent instances repeated by `start()`, `stop()`, and `destroy()`. |
| P1 | `removeEmptyAndLowerCase()` removes `0` and `false`, changes the row register, and falls on a non-zero number. | Save the original values; convert only the fields for which the type is specified. |
| P1 | Checkbox and radio receive `data-gtm-off` after the first event; subsequent changes disappear. | Repeat actions to take into account; make the "once" mode a separate setting. |
| P1 | Buttons are sent with a delay of 500 ms. When leaving the page, the sending may not take place. | Remove total latency; deliveries and navigation restrictions are addressed in a specific adapter. |
| P1 | Finding the associated search field uses `relative.value` without checking for an element. | Handle the absence of a field and report an understandable diagnostic cause. |
| P1 | `data-gtm-event` selects a region, but its value does not become an event name: the name is taken from `data-event` or action. The region element itself is excluded from `onClickEvent()`. | Separate the concepts of the area, the event name and the DOM trigger. |
| P1 | The change in state drawer is calculated by the library through its own switch. | The state provides the application; the library does not mimic business logic. |
| P1 | All rules and sending are mixed in one object with `any`. | Highlight context collection, event processing, and receiver contract. |
| P2 | README consists of a header, HTML demo does not call `init()`, there are no tests, there is no LICENSE file when MIT is claimed. | Working example, documentation, checks and license file before release. |
| P2 | `publishConfig` directs publication to GitHub Packages, no `files`, `types`, `exports`; CJS is written to `.js` inside the package with `type: module`. | Select a publication channel, limit package composition, and announce supported formats. |

### What's practically verified

On Node.js 20.19.5 and npm 10.8.2:

- `npm ci --ignore-scripts --no-audit --no-fund` is successful.
- `npm run build` is successful.
- `npx --no-install tsc --noEmit` is successful.
- `npm pack --dry-run --json` – successfully; showed that the package includes source, config, workflow and demo.
- After assembly, the `dist/app.js` is missing.
- Calls to the assembled `removeEmptyAndLowerCase()` confirmed the loss of `0`/`false`, an error on the `1` number, and the conversion of `SKU-AbC` to `sku-abc`.
- Two `init()`s on a minimal mock object, `document`, registered six handlers. The mock node traversal, which ended with the document object, caused the `elem.getAttribute is not a function` error.

The latest checks check individual functions, not behavior in a real browser. End-to-end browser tests are still needed. The original runtime was not changed in the analysis.

## Proposed markup contract

The neutral API and markup below are implemented in MVP 0.3.0. The `track` prefix is used in the new mode; the final package name should be selected separately.

```html
<section data-track-root
         data-track-product-id="SKU-AbC"
         data-track-product-name = "Shoes"
         data-track-price="129.90"
         data-track-currency="EUR">
  <div data-track-placement="product-modal">
    <button data-track-event="favorite_add">Add to favorites</button>
  </div>
</section>
```

The circuitry in the configuration determines that `price` is a number.

```ts
{
  name: 'favorite_add',
  trigger: 'click',
  properties: {
    product_id: 'SKU-AbC',
    product_name: "Shoes"
    price: 129.90,
    currency: 'EUR',
    placement: 'product-modal'
  }
}
```

Rules of the first version:

1. The action is determined by the closest element to `data-track-event` in the interaction path, and a click on the icon inside the button gives a single button event.
2. The context is collected from the action element to the nearest `data-track-root`, including it. The customized root of the instance is an additional hard boundary; it does not go beyond it.
3. The nearest value wins. The value on the button overlaps the block, the block value overlaps the section. The nested areas are isolated by the nearest root.
4. The presence of root is important regardless of the attribute value. The area without its own root is limited by the root of the instance.
5. Event name and service settings are not inherited as normal settings.A nested tagged action does not call an additional parent action.
6. Lines save the register. Types are given by schematic: string, number, boolean; absence is different from empty string, zero, and false. Incorrect value is diagnosed and excluded; absence of a mandatory field deflects the event.
7. For v1, flat parameters and key overlap are enough, and chains, arrays and rules for combining objects are just obvious extensions, not hidden magic.
8. `data-track-off` on an action or its ancestor within an area suppresses an event by the rule of presence of an attribute. Automatic tracking is not a one-time.
9. DOM attributes are read at an event; data is not cached between clicks. New items under a delegated root run without repeating `init()`.

Automation by default means interception of actions ** on clearly marked elements **. Gathering all buttons and links is a separate opt-in mode with separate rules. This retains control over the event vocabulary.

## 5. Architecture

```text
DOM -trigger/manual call
           ↓
Definition of action and boundaries
           ↓
Context Gathering → Typification → Validation
           ↓
Permission verification → conversion → routing
           ↓
dataLayer adapter | custom callback | other adapters
```

Start with a single npm package and internal modules:

- `core`: Event types, validation, conversions, routing; no mandatory access to DOM.
- `dom`: markup, node path, delegation, and context acquisition.
- `adapters`: connect receivers; Google is specific fields here.
- `debug`: An explanation of the result and source of each field.

Implemented public API: factory `createTracker(config)`, methods `start()`, `stop()`, `destroy()`, `track(name, properties)`, `trackElement(element, options)`, `inspect(element)` and `flush()`. Manual methods and automatic mode go through one validation and routing.

`inspect()` doesn't send anything: it shows the final payload, the initial elements, the overlapping values, the boundary, the errors and the selected receivers. This is an important part of the product: the analyst needs to understand why the event turned out this way.

The receiver implements `send(event)` that returns `void` or `Promise<void>`. It has a name, a filter, and its own transformation. One receiver's error does not block the others; one adapter's change of object does not affect the others. Errors are available through `onError` and debugging. No hidden queue and automatic replays in v1, because replays require a policy of takes.

The first adapter is the `dataLayer`; the second is the callback, which allows you to connect the existing SDK. So you can prove support for multiple systems without developing a large catalog of integrations.

`dataLayer` is the GTM data mechanism, not the GA4 warranty. The documentation needs an example of the corresponding trigger and GTM tag. GA4 requires a separate conversion to its fields, such as `items`, `currency`, `value`; the current ecommerce object should not be declared a ready-made GA4 contract. [data layer Google](https://developers.google.com/tag-platform/tag-manager/datalayer) and [GA4](https://developers.google.com/analytics/devguides/collection/ga4/reference/events).

## 6 Limitations to be considered in advance

**Click and successful action.** Clicking "Favorites" does not prove that the server has saved the goods. Automatic event can indicate intent. The event of a successful addition of the application causes after confirmation through `trackElement()`, retaining the advantages of collecting context. An arbitrary timer does not solve this problem. For asynchronous action, you should allow a snapshot of the context in advance if the item then disappears.

** Portals .** The library sees the real DOM tree. The modal window in `body` does not inherit the context of the previous card. In v1, we mark the root of the modal window or explicitly transfer the context to the manual API. A register of context references can be added later. React confirms the change in the physical placement of the DOM node in the [portals documentation](https://react.dev/reference/react-dom/createPortal).

** Shadow DOM .** Use the available event path `composedPath()` and work with `Element` , including SVG . Support for open shadow roots and slots check in the browser. Closed roots does not disclose internal nodes to the external handler: you need host markup or internal integration. [composedPath](https://developer.mozilla.org/en-US/docs/Web/API/Event/composedPath).

** Iframes.** Don't confuse independence from React/Angular with interaction between documents. iframe needs a copy in its document. Inter-document bridge is a separate option, especially with different origins; not to include it in MVP promises.

** SSR .** Package import is safe without `window` and `document`. Access to the browser only starts when you connect DOM tracking. This must be checked by importing to Node.

**Forms and state.** At first, explicit triggers `click`, `change`, `submit`; do not infer field assignment from CSS-class `search`. `focusout` and Enter add with predefined semantics and anti-double protection. Do not read the values of arbitrary fields automatically. Allowed fields, cleaning URL and sending permission are set by configuration; the existing application consent system connects through hook without trying to create its own CMP.

**Length.** One limited pass along the event path is preferable to a repeat `closest()` for each field. MutationObserver for delegated clicks is not required. Performance is measured on deep DOM and multiple receivers; size and speed figures are published only after measurements.

## Implementation and readiness criteria

| Phase | Status. | Completion criterion |
| --- | --- | --- |
| 1. The contract | Ready for MVP | The three buttons of the same product give a general context and different placement. |
| 2.The collector | Ready for MVP | Boundaries, overlaps, types, mandatory fields, empty values, 0/false and inspect are checked. |
| DOM and the life cycle | Ready for MVP | Start without duplicates, stop/destroy, dynamic DOM, SVG, shapes and React StrictMode checked. |
| Receivers | Ready for MVP | Two receivers, filters, conversions and bounce independence are verified. |
| 5. Package | Prepared. | Clean installation, imports and types are checked; the registry is still historical GitHub Packages. |
| 6. Pilot | Local Integration and Umami Adapter Verified | The Next.js static export and 11 scripts are ready. Enter the real panel after publication and measure the benefit ahead. |
| 7.Public issue | 0.3.0 candidate prepared, not published | Changelog, LICENSE and release verification are ready; publication and final positioning are yet to be completed. |

The first checks should be part of steps 2-4, not the last step. unit tests are suitable for the algorithm, Shadow DOM, forms, navigation and delegation need browser scripts. Separately check the removal of handlers, two isolated instances, changing attributes between clicks and stopPropagation/capture policy.

For packaging, it is reasonable to start with ESM and the browser-based script assembly format, if the connection without the collector is included in the pilot. CommonJS maintain when confirmed; then use the correct `.cjs` entry and a separate require check. The current CJS output in `.js` cannot be saved. Module Rules and entry points are described in [Node.js documentation](https://nodejs.org/api/packages.html).

CI: lockfile setup, typecheck setup, algorithm tests, browser tests, package assembly and validation. The environment matrix is determined by promised support, not automatically carried over from the old workflow. Update dependencies separately from the change in collection semantics to make it easier to find the causes of regressions.

## 8. Compatibility and migration

The new universal markup is incompatible with some of the current rules: the lower case of all fields, the one-time input events, and the specific GTM-payload. This should be recognized and released as an explicitly designated migration, rather than covertly changing the existing version.

If the current package has real customers, make a time layer of `legacy`: read `data-gtm-*`/`data-ecomm-*`, support the old `googleEvents.init()` and convert to the expected old payload. Cover real-world usage examples and describe the differences. If there are no consumers, this layer is not needed; the number and requirements of consumers are not yet known.

For a new name, check registry availability and search distinguishability. Google-specific name narrows the perception of a new library. Publication in public npm is preferably considered for ease of distribution; the current GitHub Packages setup does not in itself mean that the package is closed.

## 9 What to Leave After MVP

- Service-specific adapters beyond dataLayer and callback.
- Context registry for portals, typed objects/arrays, impression events.
- Inter-document bridges and separate WebView/desktop integrations.
- queues, re-shipping, deduplication of delivery.
- Browser extension, visual tag editor and AI markup.
- An abstract source of context for interfaces without DOM.

Now you don't need an monorepo, an framework wrapper for all ecosystems, or your own analytics server, you first need to prove the basic promise on a small, well-packed product.

## 10 How to make the library suitable for promotion

The start page and README should immediately show one example of "product data on the section, placement on the block, action on the button," the final event and transfer to two receivers. The working playground allows you to change attributes and see where each field came from.

In the pilot, measure: how many parameters had to be removed from the props buttons, how many markup repeats disappeared, how easily the analyst checks the event, which cases require a manual call, from these results to get meaningful material for promotion, not to declare the uniqueness of the idea or superiority over existing tools until a separate comparison.

The main technical part, the local integration and the Umami receiver are implemented. The next practical step is to publish the site on a separate command and confirm the events in the Umami panel, then measure the benefit and prepare the public release of the library. Report: docs/SITE_PILOT.md.
