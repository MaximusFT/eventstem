# Architecture of the library

Date: October 24, 2026. Stage 3 ROADMAP. This is a reorganization of existing code, without adding new SDK or changing the event contract.

## Modules and boundaries

| Module | Responsibility | Tolerable dependencies |
| --- | --- | --- |
| core | Neutral Event, Data Copy, schema, Validation, per-event configuration | Only core. |
| dom | Node Path, bounded-Collection, Field Sources, and Delegated Listeners | core, dom |
| delivery | Receiver's Contract, filter, Isolated Copies, Errors, pending/flush | core, delivery |
| adapters | Separate callback and dataLayer implementations | core, delivery, adapters |
| debug | Inspect - Contract, Diagnostic Copy and hook Safe Call | core, dom, delivery, debug |
| legacy | Old payload, GTM markup, ecommerce/hierarchy and historic string helpers | Common modules and legacy; neutral tracker not used |

`src/tracker.ts` is the neutral instance assembly point: creates resolver and delivery, connects DOM events to the collection, adds preview receivers, and controls start/stop. It doesn't contain attribute traversal, SDK sends, or implements diagnostic copying.

Specific files:

```text
core/events.ts TrackEvent and copying plain data
core/schema.ts definition, transformation and verification of fields
core/configuration.ts general/per-event schema
dom/tree.ts general path Element/Shadow DOM/slots
dom/collector.ts action, borders nearest-wins, off, overrides
dom/types.ts sources/result DOM-collection
dom/listeners.ts registration and symmetrical removal of listeners
delivery/types.ts delivery contracts and preview
delivery/dispatcher.ts routing, errors and flush
adapters/callback.ts transform/send transmitted by callback
adapters/data-layer.ts Document window and existing queue
adapters/ga4.ts is an explicit goal of gtag and mapping parameters
adapters/gtm.ts separate GTM-envelope over dataLayer
adapters/umami.ts Umami-client injection and flat data
adapters/payload.ts general inspections of the SDK-event shell
debug/inspection.ts public inspect and onDiagnostic isolation
legacy/google-events.ts Compatible Factory and singleton
legacy/context.ts Historical Limits GTM
legacy/events.ts AnalyticsEvent old API
legacy/data.ts Historical Clearing of Values
legacy/utils.ts historical string helpers
```

The DOM module returns collection without receivers. The public inspect adds selection preview to it; the actual preview send doesn't calculate. The Core doesn't contain DOM nodes and doesn't know the name SDK. The Delivery doesn't make adapters or scan the tree.

## Silence and compatibility

Neutral and legacy factories explicitly add dataLayer if receivers is not handed over. The apparent blank list leaves the collection without sending. The internal dispatcher itself only works with the transferred list; there are no imports of dataLayer or Google SDK.

Root `main.ts`, `events.ts`, `schema.ts`, `context.ts`, `utils.ts`, `receivers.ts` remain compatible inputs to displaced parts. `index.ts` retains public exports. The receivers facade retains the historic generic-defaults on AnalyticsEvent; universal internal contracts require an explicit event type and are independent of legacy.

The legacy and the new mode share the common DOM path and delivery. data-gtm, ecommerce, and hierarchy are isolated in legacy, not copied to core or adapters. The unconnected SDK is not added depending on and loaded when imported.

## Verifications and further developments

`test/architecture.test.mjs` checks for import/export domain dependencies, no external SDKs, loops, and known DOM identifiers in core. Behavior confirmed by existing unit/jsdoms, HTML executable contract examples, and real browser scenarios. tarball validates ESM/CommonJS imports and NodeNext types.

JSDoc/TSDoc explains public lifecycle methods, filter/transform/send, error boundaries, and the value of flush. [contract](CONTRACT.md).

GA4/GTM/Umami are added by separate adapters modules, without changing the DOM collector or dispatcher. Their SDK clients transmit the application via getClient; the SDK readiness is not implemented by a hidden core timer. [Configuration rules and mapping](CONFIGURATION.md) Support for allowlist, readiness optional policies, and cancellations remains a separate job.
