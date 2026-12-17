# Your first event without an analytics service

Use EventStem 0.4.0 in a JavaScript project with a bundler. Start with a local tarball until the first npm release.

## 1. Install the package

After the first release in npmjs.com:

```sh
npm install eventstem@0.4.0
```

See the [release guide](RELEASE.md) for publication status.

To install locally, build the package first.

In the library repository:

```sh
npm ci
npm run build
npm pack
```

Transfer the `eventstem-0.4.0.tgz` you created to your app and install it:

```sh
npm install ./eventstem-0.4.0.tgz
```

## 2. Mark up context and action

```html
<section data-track-root data-track-product-id="SKU-AbC" data-track-price="0">
  <div data-track-placement="card">
    <button data-track-event="favorite_requested">Add to favorites</button>
  </div>
</section>
```

## 3. Start the tracker once the DOM is ready

```js
import { createTracker, createCallbackReceiver } from 'eventstem';

const tracker = createTracker({
  schema: { price: 'number' },
  receivers: [createCallbackReceiver({
    name: 'console',
    send: event => { console.log(event); },
  })],
});
tracker.start();
```

The result of the click:

```json
{"name":"favorite_requested","trigger":"click","properties":{"product_id":"SKU-AbC","price":0,"placement":"card"}}
```

EventStem reads marked fields from the action up to and including the nearest root. A nested root isolates its contents. Button text and arbitrary form values stay out of the event. See the [contract](CONTRACT.md).

When unmounting, call `tracker.destroy()`. To explain the result without sending, use `tracker.inspect(button)`. For the second service, add another receiver to the same tracker; don't create a second DOM listener just for the second SDK.

## 4. Connect real delivery

Choose a receiver from the [catalog](integrations/README.md). Use a callback, dataLayer or a [GA4, GTM or Umami adapter](ADAPTERS.md). Your app manages SDK loading, consent and delivery checks.

For sites without a bundler, see the [classic script and ESM examples](CONNECTIONS.md). Framework examples cover React StrictMode and [Angular AOT and Router](ANGULAR.md).
