# Event contract and DOM inheritance

Version 0.4.0 covers `createTracker`, `data-track-*` markup and receivers. See [legacy tracking](LEGACY.md) for `googleEvents` and `data-gtm-*`.

The specification captures the behavior tested by code and tests, including refining collisions during the configuration step. For two attributes of the same element, giving the same field, added blocking diagnostics ambiguous-field. Future features and limitations are listed at the end, so as not to pass them off as working settings.

## 1. Event structure

```ts
type TrackEvent = {
  name: string;
  trigger: 'click' | 'change' | 'submit' | 'manual';
  properties: Record<string, string | number | boolean>;
};
```

The application supplies `name`. It must contain at least one non-whitespace character. EventStem preserves whitespace and case. Adapters enforce service-specific naming rules.

`trigger` describes the source: DOM is an event or an explicit manual action. `properties` is a flat object. nested objects, arrays, null, undefined, NaN and infinite numbers are not supported by property values. DOM data, SDK configuration, and references to elements are not included in the event.

The fields `level`, `hierarchy`, `position`, `product_id`, `placement` have no built-in business semantics. Their vocabulary, obligation, and types define the application. The specific structures of the GA4 or other SDK form the corresponding adapter.

## 2. Reserved attributes

| Attribute | Meaning. |
| --- | --- |
| `data-track-event` | Action name on the element; presence distinguishes action from a conventional container |
| `data-track-root` | Context Boundary; availability is important, meaning is not used |
| `data-track-off` | Disabling DOM-collection within the area under consideration; it is important that there is |
| `data-track-trigger` | Trigger action; default click, allowable click/change/submit/manual |

These four attributes don't become `properties`. The name and trigger are taken from the found action, rather than being inherited from an arbitrary container. The incorrect trigger value is not automatically replaced by click.

The remaining valid `data-track-*`s become user fields. Without alias, `data-track-product-id` gives the `product_id` key. The valid property name starts with the Latin letter and contains the Latin letters, numbers and `_`; `constructor`, `prototype`, `__proto__` are prohibited. Inadmissible DOM names are skipped; the inadmissible property name in the manual payload blocks the event with issue. The incorrect scheme is rejected when creating the tracker.

## 3. Collection and boundary algorithm

1. Determine source Element: For DOM events, use the available beginning composedPath, otherwise event.target. nested SVG/text is allowed to the element.
2. Build the ancestral path. slots takes into account assignedSlot, open Shadow DOM takes into account host. Neighboring branches and descendants are not completely scanned.
3. Limit the path to the root of the instance: Element or Document. Outside it is `outside-root`. The default is the document; after start, the selected root is the one.
4. Stop at the nearest `data-track-root`, including its fields. Otherwise use the tracker root.
5. Select the nearest `data-track-event` within this boundary. Report `missing-action` if none exists. Nested actions produce just one event.
6. Collect the fields from action up to the boundary inclusive. The icon/subject span attributes below the action found are not added to the properties of the button.
7. For each key, take the nearest value, then apply the explicit `properties` of the manual override. The empty string also overlaps the ancestor value.
8. Use the final event name to choose the schema, convert values and validate required fields.
9. If `data-track-off` is present on the original path from target to the boundary, block the event. Off on the icon below action is also counted, although its usual fields are not collected. Off after the nearest root is not counted.
10. Transmit a valid event to selected receivers. Automation additionally requires the DOM event to match the action trigger.

Root doesn't create an event by itself. An event is possible without an root attribute, but then the area is wider, right down to the root of the instance. Root on the action itself leaves only its own data. The root of the instance is tougher than markup: root above it doesn't expand collection.

`data-track-off="false"` disables collection in the same way as an empty attribute. External off is not a global ban on nested root. Manual `track()` does not read DOM and off at all. General permission to send/consent should be checked in the configuration of receivers for all paths, not just through markup.

## 4. Types, unknown fields and mapping

All valid marked fields except reserved attributes are collected. A schema validates and converts values. Unknown DOM fields remain strings. Manual events can also include finite numbers and booleans. Input values, text, URLs and arbitrary attributes are never read automatically.

General `schema` applies to all events. `events[name]` complements it and replaces the definitions of matching fields entirely. `attribute` connects the field to the full name `data-track-*`; without it, snake_case/camelCase is converted to kebab-case. Reserved and repeated source attributes are prohibited in the scheme.

| Type/situation | Rule. |
| --- | --- |
| string | Source string and case retained; optional empty string allowed |
| number | finite number or full decimal record, including sign and exponent; spaces at the edges are permissible |
| Incorrect number | Emptiness, Infinity, NaN, `12EUR`, `0x10` are not converted |
| boolean | boolean or `true`/`false` strings with spaces at the edges; `1`, `yes`, `False` are not converted |
| required | Absence, type error, and empty or whitespace-only required string block the event |
| Optional incorrect field | The field is excluded, the event remains valid, issue is non-blocking |
| The nearest incorrect field | The ancestor value is not used as a substitute; the error remains visible. |
| `0` and `false` | Valid values do not mean the absence |

Three independent conversion levels: HTML-attribute → neutral field through schema; explicit overrides manual API; neutral event → SDK payload through transform receiver.

If two different attributes of the same element through alias/normalization give the same field, the event is blocked from ambiguous-field regardless of the order of attributes. Manual override does not hide the markup conflict. On different ancestors, such sources are still involved in nearest-wins. [CONFIGURATION.md](CONFIGURATION.md).

## 5. Examples of context with accurate results

For C1 – C8, one set of settings is used:

```js
const tracker = createTracker({
  root: document,
  schema: { price: 'number', available: 'boolean' },
  receivers: [],
});
const info = tracker.inspect(document.querySelector('#target'));
```

Each example is independent. JSON below is a projection of inspect: `event` and `issues` with fields `code`, optional `field`, `blocking`. The full inspect also contains action, boundary, fields, receivers and text messages. These HTML/JSON examples are executed by checking `test/contract.test.mjs`.

### C1. Shared context, types and fields below the action

```html
<main data-track-section="outside">
  <section data-track-root data-track-product-id="SKU-AbC" data-track-price="0" data-track-available="false">
    <div data-track-placement="title">
      <button data-track-event="favorite_requested"><span id="target" data-track-placement="icon">Save.</span></button>
    </div>
  </section>
</main>
```

```json
{"event":{"name":"favorite_requested","trigger":"click","properties":{"product_id":"SKU-AbC","price":0,"available":false,"placement":"title"}},"issues":[]}
```

`section=outside` is above root and does not fall into the result. Placement icons below action do not replace placement block.

### C2. A nested root isolates its context

```html
<section data-track-root data-track-product-id="OUTER" data-track-price="100">
  <div data-track-root data-track-product-id="INNER">
    <button id="target" data-track-event="open">Open.</button>
  </div>
</section>
```

```json
{"event":{"name":"open","trigger":"click","properties":{"product_id":"INNER"}},"issues":[]}
```

External price is not inherited even if there is no price in the home.

### C3. An invalid local value shadows a valid ancestor value

```html
<section data-track-root data-track-price="100" data-track-label="Parent">
  <button id="target" data-track-event="open" data-track-price="bad" data-track-label="">Open.</button>
</section>
```

```json
{"event":{"name":"open","trigger":"click","properties":{"label":""}},"issues":[{"code":"invalid-type","field":"price","blocking":false}]}
```

If you make price mandatory, the event will be false. The empty label overrides the parent value.

### C4. The presence of off blocks collection regardless of its value

```html
<section data-track-root>
  <div data-track-off="false"><button id="target" data-track-event="open">Open.</button></div>
</section>
```

```json
{"event":false,"issues":[{"code":"disabled","blocking":true}]}
```

### C5. Off outside the nearest root has no effect

```html
<div data-track-off>
  <section data-track-root data-track-placement="inner">
    <button id="target" data-track-event="open">Open.</button>
  </section>
</div>
```

```json
{"event":{"name":"open","trigger":"click","properties":{"placement":"inner"}},"issues":[]}
```

A global ban on sending requires a common receiver filter, not an external off.

### C6. An action outside the boundary is ignored

```html
<div data-track-event="outside">
  <section data-track-root><button id="target">No action markup.</button></section>
</div>
```

```json
{"event":false,"issues":[{"code":"missing-action","blocking":true}]}
```

### C7. An action can also be the root

```html
<section data-track-placement="outside">
  <button id="target" data-track-root data-track-event="open" data-track-placement="self">Open.</button>
</section>
```

```json
{"event":{"name":"open","trigger":"click","properties":{"placement":"self"}},"issues":[]}
```

### C8. The action supplies the trigger and input values stay private

```html
<section data-track-root data-track-trigger="submit">
  <input id="target" data-track-event="option_changed" data-track-trigger="change" data-track-available="true" value="private">
</section>
```

```json
{"event":{"name":"option_changed","trigger":"change","properties":{"available":true}},"issues":[]}
```

Inspect shows a prepared event, but doesn't send it. In automatic mode, this input is sent to change, not click/submit.

## 6. Additional test cases

| Script | Expected behaviour | Existing verification |
| --- | --- | --- |
| Pressing outside of Element-root | Not sent; inspect gives outside-root | tracker.test.mjs: configured root |
| No root attribute | Collect to the root of the copy inclusive | Section 3; separate review of the contract |
| Action inside action | Only the nearest action; parent fields in the area can be inherited | tracker.test.mjs: nested actions |
| Unknown marked field | Collect as a string | tracker.test.mjs: current DOM data |
| There is no mandatory field | false, required blocking | tracker.test.mjs: required fields |
| Repeat start on the same root | One set of handlers, one send per receiver | tracker.test.mjs: lifecycle |
| Change of attributes/new button | Use the current DOM state without repeating start | tracker.test.mjs: dynamic elements |
| Two receivers, one makes a mistake. | The second receives its copy; onError reports the name of the refuser | receivers.test.mjs |
| Two intersecting trackers | Two independent deliveries are possible, no automatic deduplication. | Separate contract review |
| Capture before removing the UI button | Context is collected prior to deletion; bubble may not have time | tracker.test.mjs and site pilot |

Verification file names are found in the `test/` repository directory; the table specifies themes rather than individual API functions.

## 7 Manual calls, life cycle and asynchronous operations

- `start(root?)` involves delegation of click/change/submit to a selected root. Returns false without available DOM; `automatic: false` leaves manual API. Repeated start at the same root does not duplicate listeners; changing the root removes the old ones.
- `stop()` / `destroy()` is filmed by DOM listeners. Destroy is now equivalent to stop: the instance can be run again, manual calls remain available, started sendings are not canceled.
- `inspect(element, overrides?)` collects the result without sending it. Requires the action found even when the override name, shows the sources/overlaps/errors and preview filters of the receivers.
- `trackElement(element, overrides?)` does the same DOM-collection and sends. Name/trigger/properties override prioritizes DOM. Without override, trigger is taken from the markup or click is left: manually calling the method doesn't turn it into manual.
- `track(name, properties, options?)` traversales the DOM collection and uses common/per-event validation and receivers. trigger = manual by default. DOM - root/off restrictions do not apply to this method.
- track/trackElement methods synchronously return an event, either false in a blocking check. payload does not confirm successful delivery; receiver error does not change it to false.

Auto mode does not collect arbitrary keystrokes or typed text. Enter/Space on the native button can create a standard click; there are no additional keydown sends. Events with trigger = manual are not automatically sent.

By default, the listener works in bubble : stopPropagation to the root can stop collecting. `capture: true` reads the context to the UI handlers , so the subsequent preventDefault / cancel the operation does not cancel the intention already collected.

For a confirmed asynchronous operation result, the application receives snapshot in advance and calls track only after success:

```js
const snapshot = tracker.inspect(button).event;
const saved = await saveFavorite(); // The business operation is performed regardless of the validity of the analytics.
if (saved && snapshot) tracker.track('favorite_added', snapshot.properties);
```

Snapshot doesn't change when you update/delete the card, but it goes through a new event name diagram at track. If the application configured the consent check through the receiver's filter, it's done at the time of sending; the resolution isn't stored in snapshot. There's no built-in consent management system.

## 8 Multiple Receivers and Configuration Liability

```js
const tracker = createTracker({
  schema: { price: 'number' },
  receivers: [
    createCallbackReceiver({
      name: 'google',
      filter: () => analyticsAllowed(),
      transform: event => ({ name: event.name, params: { ...event.properties } }),
      send: payload => sendToGoogle(payload),
    }),
    createCallbackReceiver({
      name: 'other',
      filter: () => analyticsAllowed(),
      transform: event => ({ action: event.name, data: { ...event.properties } }),
      send: payload => sendToOtherService(payload),
    }),
  ],
});
tracker.start();
```

The analyticsAllowed/sendToGoogle/sendToOtherService function is provided by an application. This is an illustration of two independent callback adapters, not ready-made SDK integrations.

One tracker collects the context once for automatic action, then transmits a copy to each selected receiver. Each has a unique non-empty name, synchronous filter and send, returning void / `Promise<void>`. Callback transform is synchronous, acts only inside this adapter. Filter must be without side effects and changes payload : inspect also calls it to copy, and before sending filter is calculated again.

In the absence of a configuration, receivers uses dataLayer with a neutral object without conversion. The explicit list completely replaces default; `receivers: []` means collection without delivery. Push to dataLayer does not in itself prove sending to Google or another service.

The failure of filter/transform/send of one receiver does not stop the others. OnError gets receiver, the original event, error and phase: filter or send (transform refers to send). The error of onError/onDiagnostic itself is processed separately. `onDiagnostic` is called at issues of the real track/trackElement, not at every successful event; an automatic pass without a found action does not cause this hook.

`flush()` is waiting for the completion of the already started deliveries by the time the call is made, including processed failures. It does not wait for future events and asynchronous diagnostic hooks, does not force SDK to unload its internal queue, does not mean successful reception by the server.

A separate createTracker isolates schema, root, listeners, and delivery. If two instances listen to overlapping areas, both can process one click. Two different clients/service accounts must be supported by its adapter; the same SDK singleton cannot be considered independent customers just because two receivers are created. Native SDK tags, autocapture, and a direct SDK call can duplicate our route: the application chooses one path for one action.

## Environments, diagnostics and limits of safeguards

Import and manual callback-track are allowed without window/document. DOM-start requires a browser root. DataLayer requires a window accessible from the source of the event/settings; an error of such a receiver does not make the import unsafe.

An open Shadow DOM/slots uses an accessible path; a closed root is not disclosed to an external handler. Portal inherits the context of its actual DOM placement. Iframe requires an instance in its document; there is no inter-document bridge.

Inspect does not call send, transform, onError, onDiagnostic. The preview-filter error hits the receivers preview. Fields contains references to DOM: this is debugging information, not transport payload. Inspect shows buildability and selection of receivers at the moment, not successful delivery and not a future SDK-payload.

## Next-stage decisions, not current guarantees

| Question | Decision on the contract phase |
| --- | --- |
| Only allowed schema fields | Save the current collection of all marked fields. New allowlist mode design explicitly, do not change default imperceptibly |
| Arbitrary prefix/names of service attributes | Fixed data-track for now; customizability requires separate API and migration rules |
| Collisions of different attributes on one element | Solved in step 4: blocking ambiguous-field; nearest-wins remains on different ancestors |
| Preview transformed SDK-payload | Not yet available; do not change the purity of inspect with a hidden transform user call |
| Asynchronous filter/transform | Not supported; asynchronous can be send |
| Cancellation of deliveries, retries, deduplication and SDK readiness | Separate Adapter Policy, Not Hidden Kernel Guarantees |
| Arrays, objects, chains hierarchy | Not included in neutral contract 0.4.0; service structures can be formed by an adapter |

If an adapter implementation reveals incompatible event/mapping requirements, this specification is first updated with an explicit description of the contract change.
