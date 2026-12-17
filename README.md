# EventStem — DOM events with inherited context

[Online documentation](https://maximusft.github.io/eventstem/) · [Playground](https://maximusft.github.io/eventstem/docs/PLAYGROUND.html) · [Development plan](ROADMAP.md)

Define shared properties on a container and an action on a button. EventStem walks up to the nearest root, builds a typed event and passes it to independently configured receivers.

**0.4.0 is a release candidate.** The first public npm release of `eventstem` is pending authentication. [Install the local tarball](docs/getting-started.md) or read the [release guide](docs/RELEASE.md).

## Example

```html
<section data-track-root data-track-product-id="SKU-AbC" data-track-price="0">
  <button data-track-event="favorite_requested">Add to favorites</button>
</section>
```

```js
import { createTracker, createCallbackReceiver } from 'eventstem';

const tracker = createTracker({
  schema: { price: 'number' },
  receivers: [createCallbackReceiver({
    name: 'example',
    send: event => { console.log(event); },
  })],
});
tracker.start(); // Start once the DOM is ready. Call tracker.destroy() on unmount.
```

The click will transmit `{ name: 'favorite_requested', trigger: 'click', properties: { product_id: 'SKU-AbC', price: 0 } }`. The arbitrary form values and the text of the button are not collected.

## Guidelines

- [Script without a bundler, browser ESM and npm](docs/CONNECTIONS.md).
- [Contract: nested root, inheritance, off and types](docs/CONTRACT.md).
- [Configuration, mapping and multiple receivers](docs/CONFIGURATION.md).
- [GA4, GTM and Umami adapters](docs/ADAPTERS.md) and [catalogue of services studied](docs/integrations/README.md).
- [API and the life cycle](docs/API.md), [Angular AOT/Router](docs/ANGULAR.md), [React and regular JS](docs/CONNECTIONS.md).
- [Architecture](docs/ARCHITECTURE.md), [size and performance](docs/PERFORMANCE.md).
- [Legacy API](docs/LEGACY.md), [migration](docs/MIGRATION.md), [preparation](docs/RELEASE.md).

EventStem has no runtime dependencies. Your application loads the analytics SDKs. Tests use mock clients. Delivery to live dashboards still needs verification.

## Development

Node.js 22 or 24 current patch release:

```sh
npm ci
npm run check:all
npm run docs:check
```

`check:all` checks types, DOM, installed tarball, browser scripts, and a separate Angular app. For Linux, install Chromium:`npx playwright install --with-deps chromium`; Windows uses the installed Edge by default.

`npm run dev` serves demos at `/neutral.html`, `/react.html`, `/pilot.html` and `/` (legacy). Run `npm run docs:build` and `npm run docs:preview` for a local preview. See [GitHub Pages deployment](docs/WEBSITE.md).

`npm run test:site` requires a current static export of the optional [Next.js pilot](docs/SITE_PILOT.md).

See the [roadmap](ROADMAP.md) and [original audit and MVP history](PROJECT_PLAN.md).
