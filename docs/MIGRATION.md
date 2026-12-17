# Migrating to createTracker

EventStem delivers `createTracker`, keeping default export `googleEvents` and `createGoogleEvents`. Old and new modes have different event formats and different attributes; mixing them in one instance is not required.

Before the renaming, the local package was called `@maximusft/google-events`; the new public name is `eventstem` without scope. Update the package name in import and require statements. JavaScript API, global TrackEvents, and DOM attributes are retained when renaming.

| Legacy | Neutral option |
| --- | --- |
| `createGoogleEvents().init()` | `createTracker(config).start()` |
| `data-gtm-event` indicates a region | `data-track-root` indicates a region |
| `data-event="favorite_add"` in action | `data-track-event="favorite_add"` |
| `data-gtm-link-place` | `data-track-placement` |
| `data-ecomm-product-id` | `data-track-product-id` |
| `data-gtm-off` | `data-track-off` |
| `tags`/`map` | Explicit attributes and schema with attribute |
| `event`, `action`, `data`, `ecommerce` | `name`, `trigger`, `properties` |
| Auto-collection of links/buttons within the GTM-area | Only clearly marked actions |
| Search in CSS class, drawer - switch | Explicit trigger /name and state from the application |

Neutral mode doesn't collect form values, text, URL or ecommerce fields automatically. Settings determine your markup; output to a particular circuit is an transform adapter. Specifically, GTM typically needs `{ event: event.name, ...event.properties }`, and ecommerce GA4 requires the corresponding items/currency/value that you configure.

New rows are not lowercase. If reports need an old conversion, specify it explicitly in transform of the corresponding receiver. Incorrect proximate value is not replaced by parent value; inspect shows it and overlapping sources.

Recommended transition: leave the legacy tracker running, add a new markup to a separate area, create a neutral instance with a limited root and callback receiver for verification. After comparing payload, disable legacy collection in the transferred area and connect the desired SDK / tags. Do not run both systems on the same business activities without the intention of obtaining duplicates.

legacy corrections relative to the original 0.2.0 also change the results: limited areas, case retention, repeated input events and no timer 500 ms. [LEGACY.md](LEGACY.md). The public release of this version has not yet been completed.
