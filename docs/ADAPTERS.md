# GA4, GTM and Umami adapters

Version 0.4.0 includes independent receivers for GA4, GTM and Umami. Tests use mock clients in Node.js, jsdom and the browser. The application supplies each SDK. Live dashboard delivery remains unverified.

## Two services, one collector.

Initialize the SDKs in your application, then configure the tracker.

```js
import { createTracker, createGa4Receiver, createUmamiReceiver } from 'eventstem';

const tracker = createTracker({
  schema: { price: 'number', available: 'boolean' },
  receivers: [
    createGa4Receiver({
      name: 'ga4-main',
      measurementId: 'G-YOURID',
      getClient: () => window.gtag,
      filter: () => analyticsAllowed,
    }),
    createUmamiReceiver({
      name: 'umami-main',
      getClient: () => window.umami,
      filter: () => analyticsAllowed,
    }),
  ],
  onError: failure => { console.warn(failure.receiver, failure.phase, failure.error); },
});
tracker.start();
```

The analyticsAllowed variable belongs to the application; there is no built-in consent system. GetClient is only for the selected receiver when sending: the creation of an instance and inspect does not refer to SDK. Each SDK manages its own site/project, init, identity, region and automatic collection.

For an event `open` with `{ price: 0, available: false }`, GA4 receives an event command with params `{ price: 0, available: 'false', send_to: 'G-YOURID' }`, Umami is named open and data `{ price: 0, available: false }`.

## Settings GA4

`createGa4Receiver(options)` → `EventReceiver<TrackEvent>`.

| Setting up | Rule. |
| --- | --- |
| measurementId | Mandatory explicit assignment; copy G-ID from GA4 settings. Checks for a non-empty line with no spaces, no property/account existence |
| getClient | Mandatory function returning configured gtag or undefined |
| name | Unique name of receiver; default ga4 |
| filter | Synchronous filter of neutral events |
| transform | Synchronous conversion to `{ name, params }`; default takes neutral name/properties |
| maxParameters | Positive integer, default 25; number of parameters without send_to. This is a local check, not an account quota change. |

Explicit measurementId always overlaps send_to from properties/transform. For two purposes, create two named receivers with the desired ID/clients; do not use the same default-name twice in the same tracker. [official documentation](https://developers.google.com/tag-platform/gtagjs/routing).

The adapter checks for a non-empty name up to 40 with a Latin letter at the beginning, Latin letters/digits/underscore hereinafter; object params, parameter limit and finite top-level numerical values. The GA4-names reserved, ecommerce nested structures and all parameter quotas/lengths are not fully checked. Complex params is formed by an explicit transform and requires verification on a real SDK.

The policy of this adapter: boolean top-level is converted to string true/false. This does not change the types of other receivers; the numbers 0 are stored, nested values are not normalized automatically. Params is copied, including nested objects / arrays, then a protected send_to is added. There are no commands config, consent, set or automatic pageviews. [Google tag event API](https://developers.google.com/tag-platform/gtagjs/reference).

```js
createGa4Receiver({
  measurementId: 'G-YOURID',
  getClient: () => window.gtag,
  transform: event => ({
    name: event.name === 'favorite_added' ? 'add_to_wishlist' : event.name,
    params: { items: [{ item_id: event.properties.product_id }] },
  }),
});
```

This is an illustration of mapping, a non-universal ecommerce contract for all events: the required fields and correctness of the recommended event are checked by the application/its integration.

## Settings Umami

`createUmamiReceiver({ name?, getClient, filter?, transform? })` → `EventReceiver<TrackEvent>`. Default is the name umami; transform returns `{ name, data }`, neutral name/propertiess are used by default. The client provides the track method (name, data), and his this is saved.

The first adapter supports flat data with string/number/boolean, finite numbers, up to 50 properties, strings up to 500 characters and a name up to 50 characters. The wrong field rejects this sending; there is no quiet truncation / rounding. JSON - the Umami itself is wider: for other structures, callback remains. The additional processing of numbers by the service itself and its limitations are not replaced by local validation. [Functions and data](https://docs.umami.is/docs/tracker-functions), [namesake](https://docs.umami.is/docs/track-events).

Website ID and the domains belong to the connected SDK, not the receiver name. Two receiver around the same window.umami are not declared as two independent website clients. ma-x.im domain, renaming contact-click and waiting for a script from the personal pilot are not sewn into the library.

## Route through GTM

If the application uses GTM, choose a separate `createGtmReceiver`:

```js
import { createTracker, createGtmReceiver } from 'eventstem';

const tracker = createTracker({
  receivers: [createGtmReceiver({ layerName: 'dataLayer' })],
});
tracker.start();
```

Settings: name (default gtm), layerName (default dataLayer), window, filter, transform. Default-payload - `{ ...event.properties, event: event.name }`: the service event overlaps the user property of the same name. Transform can return its object with the empty string event and nested data. The nested payload is copied before the push.

The existing push method and the selected window/queue are saved. Without window, the event document window is used, then the available global window. The container, Custom Event trigger, variables and tag configures the application. A successful push means only queuing. [Data layer Google](https://developers.google.com/tag-platform/tag-manager/datalayer).

Generic `createDataLayerReceiver` is saved: without transform, it transmits `{ name, trigger, properties }`, not GTM-envelope. You don't have to change that silence for GTM. For one GA4, choose one single action route, a straight gtag or GTM tag. Native click-trigger GTM can also duplicate our Custom Event.

## Readiness, Errors and flush

- GetClient is not a bootloader. If it returns undefined/the wrong client when it is sent, the send ends with an error through onError with the receiver's name and phase = send.
- If the client appears later, the next event uses it; the missed event does not play. If you want to order it differently, the application can run tracker after SDK is ready or implement its own limited callback receiver.
- The exclusion of transform/getClient/SDK and rejection of the returned Promise refers to the error send. Filter = false causes neither transform nor getClient. Errors of the basic configuration of the constructor - TypeError before the start of the tracker.
- The actual SDK Promise return is expected. The arbitrary objects/wrappers/boolean are not interpreted as server receipts; the callback Google event_callback is not automatically added. the Flush is waiting for the send to work, not the internal SDK queues or panel confirmation.
- Our route Filter doesn't disable SDK pageviews, native tags, or autocapture. Manage them in the app and check that there's no second path for a single action.

Local automatic checks are used only by mock clients; browser scripts confirm call shells without connecting services. To confirm the release, separately check the real versions of SDK and the event in the test panels is part of the pilot / stage 8.
