# API reference

Version 0.4.0 is available through module imports or the classic `TrackEvents` global. See the [event contract](CONTRACT.md). The package includes TypeScript declarations.

## Creation and settings

`createTracker(options?)` creates an independent instance. Import and constructor don't set DOM listeners. Configuration errors (incorrect schema, empty/repeat names receivers) throw out TypeError.

| Option | Meaning |
| --- | --- |
| root | Document or Element. Sets the listener target and traversal boundary. Defaults to document on start. |
| automatic | By default, true; false leaves manual API without a subscription |
| capture | Set to true to collect before bubbling handlers run. Defaults to false. |
| schema / events | General and per-event field definitions; [priorities](CONFIGURATION.md) |
| receivers | Named receivers; unspecified – generic dataLayer, empty array – delivery disabled |
| onError | filter/send error with receiver, phase, error and a copy of event |
| onDiagnostic | Collection result from issues; callback error does not interrupt delivery |

`onError` and `onDiagnostic` can return Promise; their errors are isolated. `filter` and `transform` handlers are synchronous. Multiple services in one area receive an event from a single instance; intersecting standalone trackers are not automatically deduplicated.

## The life cycle

| Method | Outcome and action |
| --- | --- |
| start(root?) | boolean : subscribe to click/change/submit ; false without available DOM . Re-run with the same root does not add listeners. |
| stop() | Remove listeners. Returns void. |
| destroy() | void: compatible alias stop; allows new start and manual calls |
| flush() | Returns a promise that waits for pending deliveries. SDK queues and server confirmation are outside its scope. |

Removing listeners does not cancel already started deliveries. If you replace the DOM-root, destroy your previous subscription. [React and regular JS](CONNECTIONS.md), [Angular](ANGULAR.md).

## Gathering, Explanation and Manual Events

`inspect(element, overrides?)` returns a `TrackInspection` with event or false, action, boundary, fields, issues and receivers. It evaluates filters on copies without transforming or sending events. Convert DOM references to IDs or tag names before serializing diagnostics, as in the [playground](PLAYGROUND.md).

`trackElement(element, overrides?)` collects and sends an event over an DOM contract. Returns TrackEvent or false for a blocking problem. Overrides: name, trigger, properties; properties use the final keys schema. The method takes into account root/off, schema and onDiagnostic.

`track(name, properties?, { trigger?, document? }?)` sends explicit properties through the same schema/receivers; DOM-root/off is not verified. Trigger is the default manual. Document sets a window for window-based receivers. The method works without DOM unless the receivers require it.

Return of an event from track/trackElement means successful collection/validation, not successful delivery. One receiver's error does not block others; asynchronous send participates in flush. For confirmed business operations, call track after the transaction is successful, rather than give a click for completing the purchase.

## Receivers and Historical API

`createCallbackReceiver`, `createDataLayerReceiver`, `createGa4Receiver`, `createGtmReceiver`, `createUmamiReceiver` create receivers without their own DOM listeners. Settings, SDK client types, mapping, and limitations in the DOM listener. [adapter](ADAPTERS.md) and [configuration](CONFIGURATION.md).

The default export remains `googleEvents`. Use the named `createTracker` export for new code. See [legacy behavior](LEGACY.md) and [migration](MIGRATION.md).
