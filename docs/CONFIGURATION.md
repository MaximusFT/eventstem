# Configuration, mapping and independent instances

In 0.4.0, `schema` and `events` define shared field rules. Each receiver uses `filter` to select events and `transform` to map them to its service format.

## 1. What settings are responsible for

| Layer | Settings | Outside its scope |
| --- | --- | --- |
| DOM - collection | root, automatic, capture, service data-track - markup | SDK Settings and Business Field Names |
| Neutral fields | schema, events, attribute, type, required | Format of a specific SDK |
| Manual event | name, trigger, properties overrides | Global reconfiguration of the instance |
| Choice of appointment | The receiver's unique name and its filter | Initialization of the service account |
| Format of appointment | Synchronous transform in callback/dataLayer | Changing payload to another receiver |
| Delivery | send, onError, flush | Panel Confirmation, retries, and SDK boot without explicit policy |

schema/events/receivers configuration is fixed when you create a neutral tracker. Reconfigure with a new instance to clean the old one. Exceptions: start (otherRoot) changes the root, and filter can read the current send-out-of-circuit permission state.

## Order and priorities

1. The final name is clearly override trackElement, otherwise data-track-event. For track, the name always conveys the app.
2. Schema: the general scheme is supplemented by `events[resolved name]`. The definition of the matching field is replaced by **whole**: type, attribute and required are not combined separately.
3. Field source: alias attribute from the chosen circuit, or normalization of the data-track name. Among ancestors, the nearest value wins; descendants of action do not add its properties.
4. Manual propertiess override the collected values, then type and validate the final circuit, and trigger override also prioritizes DOM.
5. Each receiver is given a separate copy of the valid event. Its filter decides **to** its transform; the filter works with neutral names, not SDK.
6. Transform forms only payload of this destination; send gets the result transform. The filter and transform are synchronous, send can return `Promise<void>`.

Manual properties uses logical field names; attribute applies to DOM rather than renaming manual payload keys. Neutral properties remains flat. Transform can assemble a nested SDK structure, including an items array for ecommerce, but the requirements for it are checked by a specific adapter, not a neutral event circuit.

There is no separate common transform before validation/routing. The general clean function can be explicitly invoked from multiple transformss; it should not change the input event. If you want to change the neutral event itself, use explicit manual overridess validating. Don't mix this normalization with renaming for one service.

Example of replacing the definition in its entirety:

```js
const tracker = createTracker({
  schema: { amount: { type: 'number', required: true, attribute: 'data-track-total' } },
  events: { preview: { amount: 'string' } },
  receivers: [],
});
```

For preview, the amount field is an optional string with the original data-track-amount. Required and alias of the general scheme are not stored. Data-track-total without a separate definition becomes the usual unknown field total. Schema is not yet a list of allowed fields: all permissible explicitly marked data-track fields are still collected.

## 3. Absence, incorrect values and collisions

- A missing mandatory field or an incorrect mandatory value blocks the event. An optional incorrect value is excluded from issue. The ancestor value is not used to mask a near-term error.
- The empty optional string, the number 0 and boolean false are stored. Null/undefined /arrays/objects are not acceptable neutral values.
- Repeating a single attribute on different ancestors is a common nearest-wins inheritance, not a conflict.
- Two **different attributes of the same element**, resolved into the same logical key via alias/normalization, give a blocking `ambiguous-field`. The order of HTML attributes should not depend on the sent payload. One issue is created on the field/element; the sources remain available in inspect, but for the rejected ambiguous field, fields.value cannot be considered the chosen correct value.

An example of a conflict at schema `item_id: { type: 'string', attribute: 'data-track-sku' }`:

```html
<button data-track-root data-track-event="open"
        data-track-sku =" A "data-track-item-id =" B ">Open</button >
```

The result is: event = false, issue ambiguous-field with field = item_id, the delivery does not start. The explicit properties override does not hide the error of such markup; fix the attributes or use the fully manual track without DOM collection. If these sources are located on different ancestors, the nearest source is: alias does not give the more distant node additional priority.

The collisions in payload of a particular service are solved by its transform explicitly. In the example below, item_id is taken from product_id and replaces the input property of the same name. It's a specific purpose rule, not a new universal core semantics. Unsupported SDK fields should not be tacitly the limitations of all other receivers.

## 4. Three working configurations

Executable source: `examples/configuration.mjs` in the repository and tarball. It uses relative imports of the collected library; when copying to an application, replace `../dist/index.js` with `eventstem`. These are examples, not new public package factories or ready-made GA4/Umami SDK adapters. External send functions are provided by the application.

General HTML card:

```html
<section data-track-root data-track-product-id="SKU-AbC" data-track-price="0" data-track-available="false">
  <button data-track-event="favorite_requested">Add to favorites</button>
</section>
```

### One service

The example factory `createSingleReceiverTracker(root, send, isAllowed?)` creates one callback receiver analytics. Send receives a neutral event with typed price=0 and available=false. Start/clean up tracker.start()/destroy(), the repeat start does not add a second set of listeners.

```js
const tracker = createSingleReceiverTracker(document, sendToAnalytics, () => analyticsAllowed);
tracker.start();
// When unmounting: tracker.destroy().
```

If send doesn't require conversion, transform doesn't. The choice of an external SDK stays inside the send adapter, not inside the DOM collector.

### Two services with different formats

`createMultiReceiverTracker(root, { primary, secondary }, isAllowed?)` creates one collector and two receivers:

```js
const tracker = createMultiReceiverTracker(document, {
  primary: sendToPrimary,
  secondary: sendToSecondary,
}, () => analyticsAllowed);
tracker.start();
```

| Receiver | Filter | Mapping for favorite_requested |
| --- | --- | --- |
| primary | Permission and name favorite_requested/favorite_added | `{ event: 'wishlist_click', params: { price: 0, available: false, item_id: 'SKU-AbC' } }` |
| secondary | Only permission. | `{ name: 'favorite_requested', data: { product_id: 'SKU-AbC', price: 0, available: false } }` |

Filter primary compares the original name favorite_requested; wishlist_click exists only after its transform. The rest of the valid events go secondary. Both filters read the isAllowed function every time they send, including manual; the resolution is not written in DOM or snapshot. It's only our route resolution, not autocapture/pageviews SDK control.

The original event and payload secondary do not change, even if the send primary changes its copy. For two projects of the same SDK, transfer different prepared SDK clients if the service itself supports this model. The receiver names are unique within the same tracker, but are not the SDK project ID.

### Two isolated areas

`createIsolatedTrackers(leftRoot, rightRoot, { left, right }, isAllowed?)` creates independent trackers on two non-intersecting Element roots. Each has its own delivery and lifecycle; destroy on the left does not disable the right one. The same name analytics is acceptable in different instances.

```js
const trackers = createIsolatedTrackers(leftRoot, rightRoot, {
  left: sendLeft,
  right: sendRight,
});
trackers.left.start();
trackers.right.start();
// Clean each area: trackers.left.destroy()/trackers.right.destroy().
```

In these fragments, send functions, Element roots, and the actual variable analyticsAllowed provides an application; factories are imported from a copied example file.

Roots select the application. If the areas are nested/crossed, both trackers can handle one click. The example factory does not perform hidden deduplication and does not guarantee the independence of the overlapping areas. For one action in two services, use the previous scenario with two receivers.

## 5. Debugging and delivery boundaries

Inspect shows the sources, overlaps and issues, and receivers shows the choice of named receivers. Selected = false without error means a negative result filter, selected = false with error is a filter error. Preview does not call transform/send : SDK-payload is not calculated in advance, and during sending filter is checked again.

`onDiagnostic` reports build/validation problems, `onError` reports receiver-specific error, and phase filter/send (transform is part of send). A successfully assembled payload doesn't confirm sending. Flush waits for sends already started, doesn't confirm the panel, and doesn't clear the SDK's internal queue.

The default is dataLayer. Explicit receivers replaces this default completely; receivers =[] Callback/DOM collectors don't load SDK. [CONTRACT.md](CONTRACT.md), features of services: [catalogue](integrations/README.md).

## 6.Verification and the next step

`test/configuration.test.mjs` runs the example factories: single receiver, different mapping/routes, resolution change, re-start, cleanup and independent areas. Additional scenarios test per-event priority and attribute conflict in both orders. Errors and asynchronous isolation of receivers are also covered by existing delivery tests.

The individual GA4/GTM/Umami adapters are implemented in the following step: [API and limitations](ADAPTERS.md). Global transform, allowlist, asynchronous filter, and automatic deduplication were not added during the configuration phase.
