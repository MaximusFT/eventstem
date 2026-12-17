# Using the JavaScript builds

Local candidate 0.4.0 has not yet been published. Receiving tarball described in [quick start](getting-started.md). In all variants of the service, SDK loads the application; the library starts listening to DOM only after `start()`.

## Normal script without a bundler

Copy `track-events.global.js` from the assembled `dist` into your static assets. The path below is an example of your site structure:

```html
<section id="shop" data-track-root data-track-product-id="SKU-AbC">
  <button data-track-event="favorite_requested">Add to favorites</button>
</section>
<script src="/assets/analytics/0.4.0/track-events.global.js"></script>
<script>
  const tracker = TrackEvents.createTracker({
    root: document.querySelector('#shop'),
    receivers: [TrackEvents.createCallbackReceiver({
      name: 'console', send: event => console.log(event),
    })],
  });
  tracker.start();
</script>
```

Place both scripts after the markup. In `<head>`, give both external scripts `defer` and load the library first. Avoid `async` when order matters. For CSP, use an allowed external initializer or an application-provided nonce.

The `window.TrackEvents` Global Object has exactly six functions:

| Function | Appointment |
| --- | --- |
| `createTracker` | Neutral tracker and its lifecycle/inspect/flush |
| `createCallbackReceiver` | An arbitrary processor or SDK |
| `createDataLayerReceiver` | Default neutral event queue |
| `createGa4Receiver` | GA4 with explicit measurementId and getClient |
| `createGtmReceiver` | GTM with event field |
| `createUmamiReceiver` | Umami with getClient |

Contract settings are the same as npm API, see. [configuration](CONFIGURATION.md) and [adapter](ADAPTERS.md). Legacy singleton is not included in the global build. The file download does not trigger the tracker itself, does not load SDK and does not create a queue. If `receivers` is not specified, the normal default dataLayer is used when sending; to disable delivery, transmit `receivers: []`.

Load the script once per page. Reloading replaces the global object and leaves existing trackers running. Call `destroy()` before replacing a tracker.

## Native browser ESM

Copy `dist/index.js` to assets and import URL from an external JS module:

```js
import { createTracker, createCallbackReceiver } from './assets/analytics/0.4.0/index.js';

const tracker = createTracker({
  receivers: [createCallbackReceiver({ name: 'console', send: event => console.log(event) })],
});
tracker.start();
```

Load the module with `<script type="module" src="./app.js"></script>`. Bare package names require an import map or bundler. Serve files over HTTP(S) with a JavaScript MIME type. Loading via `file://` is untested. ESM exports include legacy functions and leave the `TrackEvents` global untouched.

## npm and UI - frameworks

The ESM import and CommonJS require are selected via the exports package; separate `.d.ts` and `.d.cts` are supplied. The clean tarball setup, both runtime formats and NodeNext types are verified by the `npm run test:package`. The CJS is not designed for direct `<script>` in the browser.

In React, create an instance after mount and call `destroy()` to cleanup effect. Existing example `examples/react` passes the StrictMode browser test. If root is experiencing a route change, no re-run is needed: delegated listeners see new child elements. If root is replaced, destroy the previous instance and create a new one with the new root. Portal markup must have its own DOM context.

For Angular, there is. [separate application with production AOT and Router](ANGULAR.md): the directive triggers the tracker after rendering and removes listeners through DestroyRef. Dynamic buttons checked, context change, root destruction, return to the route and no takes. Example sets up a ready-made tarball library.

## Proven stand-alone examples

After `npm run build`, open through any static HTTP server `examples/browser/classic.html` or `examples/browser/module.html` at the root of the repository/unpacked tarball. Keep the relative locations of `examples` and `dist`. These are normal HTML/JS files without Vite and TypeScript compilation. They show inheritance, dynamic buttons, stop and restart. Browser tests distribute these files directly to a separate HTTP server.

## Versions and portability

The `/assets/analytics/0.4.0/` path belongs to your site; when placed in the subpath, use the corresponding base path or relative URL. It does not depend on GitHub-owner or the location of the original repository. Copy single build files to the specific version directory and update the link explicitly. Do not replace the contents of the already cached versioned URL; intermediate builds of the candidate require their own directory number/hash. There is no public CDN/`latest` URL yet.

Source maps is optional for runtime. When they are published, keep the name and adjacent location of `.map` from dist; they contain source code. Files are not yet miniaturized. Size and measurement conditions are in [report](PERFORMANCE.md).
