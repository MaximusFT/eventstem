# Angular DOM context and lifecycle

An example is in `examples/angular`. This is a separate application Angular 21.2.25, CLI/build 21.2.28 and TypeScript 5.9.3 with production AOT and a strict template check. Angular is not added depending on the library. Versions are fixed in package.json and a separate lock repository file.

## Launch from the repository

```sh
npm ci
npm run test:angular
```

On Linux, before the first browser check, run `npx playwright install --with-deps chromium`; on Windows, the default is the installed Edge. Node must meet the requirements of Angular 21: 20.19+, 22.12+ or 24+ in the appropriate supported branch. [compatibility table](https://angular.dev/reference/versions).

The command builds a library, installs Angular dependencies through `npm ci` into a separate folder, creates tarball libraries and installs it without saving it in manifest/lock example. For the last installation, the script uses local `npm exec --package=npm@11.6.2`: installed npm 10 fellal in optional-peer resolver Angular. The global version of npm does not change. Then Angular CLI collects production assets , and Playwright checks them through a simple HTTP server. No alias on src or simlinks to the library are not. Temporary tarball is deleted after installation; the installed package remains in node_modules example resolver resolver resolver Angular.

For manual viewing after inspection:

```sh
node scripts/serve-angular.mjs
```

Open `http://127.0.0.1:5182/shop`. The store shows field inheritance, new buttons, replacement of goods, unmounting of the card and moving to another page. The log experiences routes; the real SDK is not connected. The launch scripts are in the repository, and the Angular source code is also included in the tarball library.

## Connecting to your Angular application

Set the local tarball on [quick start](getting-started.md); after publication, the selected register will be used. Imports remain normal:

```ts
import { createTracker, createCallbackReceiver, type TrackEvent } from 'eventstem';
```

In an example. [TrackContextDirective](../examples/angular/src/track-context.directive.ts) attached to the element with root :

```html
<section trackContext data-track-root
  [attr.data-track-product-id]="product.id"
  [attr.data-track-price]="product.price"
  [attr.data-track-available]="product.available">
  <div data-track-placement="title">
    <button data-track-event="favorite_requested">Add to favorites</button>
  </div>
</section>
```

Add the directive to the `imports` standalone component. [EventLog](../examples/angular/src/event-log.ts) as callback receiver; in your application, replace it with your service or [analytics adapters](ADAPTERS.md). The directive is an example of application integration, not the new Angular API in the library.

The directive receives root through `ElementRef`, creates a tracker in `afterNextRender` and registers `destroy()` through `DestroyRef.onDestroy`. Render callback is launched after the DOM render and skipped on the server; [Angular describes these life cycle points.](https://angular.dev/guide/components/lifecycle). The callback handler updates the signal log, so the example works with the zoneless change detection explicitly enabled.

One root contains one tracker with several receivers. When buttons appear/disappear through `@if`, listeners don't recreate. When you change to the same root, the next action reads the current DOM attributes. If root is destroyed with the component, listeners are removed; a new instance of the component creates a new tracker. Place the directive on the stable root or on the conditional element itself, rather than on the component that continues to store a reference to the already replaced internal DOM.

## Routing and verification boundaries

The example uses a real Angular Router with `/shop` and `/about`. When you leave the page, the store is destroyed; a return via a link or browser back creates it again. The event log is located above the router outlet and stored between transitions. Setup Router follows: [formality](https://angular.dev/guide/routing/define-routes).

When you reuse an Angular component on a parameterized route, update the context attributes; the tracker remains tied to the same DOM-root. A custom RouteReuseStrategy that saves the detached page may not call destroy: if necessary, disable and turn on the tracker at detach/attach explicitly.

Browser scripts check for price/available types (including 0/false), dynamic button, current product, root deletion/creation, Router transitions and no duplicates. Cleanup check clicks on the saved remote branch DOM: its old listener should not send an event. production AOT is checked in Chromium/Edge; SSR/hydration, NgModule, other versions of Angular and the arrival of events in real analytics dashboards is not confirmed by this check.
