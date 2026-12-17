# Legacy: Google Events

Compatible mode `createGoogleEvents()` retains the attributes `data-gtm-*` and `data-ecomm-*`. For new integrations, use the neutral `createTracker()` of the `data-ecomm-*`. [basic documentation](../README.md). This document describes only legacy mode.

## Local launch

To develop: Node.js 22 or 24 of the current patch release. Current changes were also checked on Node.js 20.19.5; test jsdom 27 requires Node.js 20.19+, 22.12+ or 24+.

```sh
npm ci
npm run dev
```

Open an address that will output Vite. In the demo, three buttons of one product, two receivers, and a second receiver's error switch, these are UI interactions, not server-confirmed additions to favorites.

```sh
npm run typecheck
npm test
npm run test:package
npm run check
```

`npm test` assembles a library and checks it in Node test runner with jsdom. These are basic regression checks; a separate set of tests in real browsers has yet to be added.

`npm run test:package` checks the already assembled tarball: file composition, installation in a clean project, ESM/CommonJS and types in NodeNext mode. `npm run check` runs all the checks in the right order.

## Use of use

```ts
import { createGoogleEvents } from 'eventstem';

const tracker = createGoogleEvents();
tracker.init({ tags: { category: 'category' } });
// When unmounting the application:
// tracker.destroy();
```

The Default export, and the `googleEvents`, is a common instance for compatibility. The factory creates instances with independent settings. For CommonJS: `const { createGoogleEvents } = require('eventstem')`.

```html
<section data-gtm-event
         data-ecomm-product-id="SKU-AbC"
         data-ecomm-product-name="City Shoes"
         data-gtm-category="Shoes">
  <div data-gtm-link-place="modal">
    <button data-event="favorite_add" data-ecomm-event-name="add">
      Add to favorites
    </button>
  </div>
</section>
```

The result in `window.dataLayer` includes:

```js
{
  action: 'click',
  event: 'favorite_add',
  data: {
    'link-label': 'The Chosen One',
    'link-place': 'modal',
    'link-type': 'button',
    'link-url': '@Chosen',
    'page-area': '2',
    restriction: 'public',
    category: 'Shoes'
  },
  ecommerce: {
    'event-name': 'add',
    'product-id': 'SKU-AbC',
    'product-name': 'City Shoes',
    'product-position': 'modal'
  }
}
```

`dataLayer` itself doesn't send data to GA4. You need customized GTM tags or other consumer. Ecommerce format here is an existing library format, not a finished GA4 schema.

## Receivers of events

```ts
import {
  createGoogleEvents,
  createDataLayerReceiver,
  createCallbackReceiver,
} from 'eventstem';

const tracker = createGoogleEvents({
  receivers: [
    createDataLayerReceiver(),
    createCallbackReceiver({
      name: 'custom-analytics',
      filter: (event) => event.event === 'favorite_add',
      transform: (event) => ({
        name: event.event,
        properties: {
          productId: event.ecommerce?.['product-id'],
          placement: event.data['link-place'],
        },
      }),
      send: (payload) => {
        // Replace your analytics system with SDK.
        console.log(payload);
      },
    }),
  ],
  onError: ({ receiver, phase, error }) => {
    console.error(receiver, phase, error);
  },
});
tracker.init();
```

`receivers` and `onError` are set in a factory or `init()`. Without `receivers`, one dataLayer receiver is used. The explicit list replaces it; `receivers: []` allows only data collection and return. Repeated `init()` without these settings saves the previous receivers; `onError: undefined` returns standard error output to console.error. Receiver names must be non-empty and unique.

Each receiver receives its own copy of the current event and the sending context. `filter` synchronously decides whether it needs this event; `transform` synchronously converts it to any circuit, the type of which is output TypeScript. These functions do not change the data of other receivers or payload returned by the tracker. `send` returns void or `Promise<void>`; asynchronous receivers run independently.

The filter, transform, and send errors do not block the other receivers. `onError` receives the receiver name, the original event, the error, and the phase: `filter` or `send` (including transform). The error of the onError itself outputs to the console and does not interrupt delivery. There are no repeats or warranties of delivery to the server: the result of SDK determines the actual completion of the shipment.

`trackElement()` and `dispatchEvent()` return the collected event synchronously. `await tracker.flush()` waits for the completion of deliveries already started by the time of the call, including bounce processing; is not a confirmation of successful delivery. Asynchronous onError has its own error handling, but flush does not wait for it to complete. `destroy()` removes the DOM subscription and allows the started deliveries to complete.

The DataLayer receiver uses the event document window, which allows you to work with iframe without a common global queue. You can specify `window`, `layerName`, `filter`, and `transform`. An existing object with the push method is saved; an incompatible queue value causes a diagnosable error instead of overwriting.

For your own adapter, it is enough to implement `EventReceiver`:`{ name, filter?, send(event, context) }`. The context contains the original document; filters and callbacks must take into account that a direct change to the DOM itself remains an application change.

## Rules of context

- `data-gtm-event` represents a region. Its value remains a marker, not an action name. `data-event` sets a name in action; DOM-action is the default.
- The nearest area restricts all fields, including ecommerce and custom tags. The domain's own data is included; the nested area does not inherit the outer one.
- For ordinary fields, the nearest attribute overlaps the parent attribute, including the explicitly defined blank string. The empty string is excluded from payload, but is not replaced by the ancestor value.
- `component-name`, `component-type`, `link-hierarchy` remain chains of `section > element`. The `<field>-root` attribute, even empty, stops only the chain of the corresponding field. The common boundary uses `data-gtm-event`.
- `tags: { output: 'source' }` adds the nearest value of `data-gtm-source` to `data.output`. `map` renames the fields already collected.
- Attribute values remain strings. Register is saved; there is no forced typing yet. Normalizer saves numerical 0, false and arrays for program-transmitted data.
- `data-gtm-off` on the action or ancestor within the domain disables the event by the presence of the attribute. Checkbox, radio, and conventional fields are no longer automatically disabled.
- The context is read anew with each event. New elements within the domain work without re-initialization.

## Life cycle and manual mode

```ts
tracker.init({ root: document.querySelector('#app')!, automatic: false });
tracker.trackElement(button); // Returns payload or false.
tracker.destroy();
```

`init()` first removes the previous instance handlers. Re-initialization saves and enhances the `map`/`tags` settings; for a clean configuration, create a new instance. `destroy()` removes handlers, saving settings and the ability to manually submit.

In automatic collection, `root` restricts subscription and search of the area. Nothing is tracked outside; `data-gtm-event` must be present inside. Manual `trackElement()` uses the nearest region of the transmitted item itself, regardless of the root of the automatic subscription. `dispatchEvent(element, root)` sets the boundary explicitly.

Imports are safe without `window`/`document`; `init()` without available DOM returns false. Listening to click, focusout, Enter for legacy search fields and change for select. Listeners work in the surfacing phase: the stopped event does not reach the library. Two instances with overlapping subscription areas can send two events.

Open shadow roots and slots are supported by the collector and verified in jsdom. Closed roots hide the internal elements. Portals inherit the context of the actual DOM location. iframe requires an instance in the iframe document; there is no inter-document bridge.

## Changes in behavior relative to the initial 0.2.0

Attribute names and form GTM-payload are saved, but corrections change some results: data register/URL is saved, fields are not out of the area, repeated shape changes are accounted for, buttons are sent immediately without delay 500 ms. `data-gtm-off` is valid on ancestors. `tags` with different names output/source now reads source. Select sends change instead of incorrect focusout-payload. These changes need to be considered when migrating the existing markup. Public release with the new semantics has not yet been published.

The Legacy `data-gtm-drawer-inverse-name` switch and the CSS class search definition are retained, and their replacement is for the next stage of the event contract.

## Package assembly

```sh
npm run build
npm pack --dry-run
```

The EventStem package contains ESM, CommonJS, corresponding types, source maps and documentation. Before packaging, checks are launched. The target registry is public npmjs.com; the first release awaits entry into npm. [Versions and publication](RELEASE.md).

Detailed initial audit and subsequent stages: [PROJECT_PLAN.md](../PROJECT_PLAN.md).
