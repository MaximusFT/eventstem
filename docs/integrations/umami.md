# Umami

Retrieved: October 24, 2026 Status: createUmamiReceiver implemented and exported by library, verified with mock clients; real SDK/panel by this version has not yet been confirmed.

## Connection and event

The main confirmed path is script with website ID from the site settings. [Connection.](https://docs.umami.is/docs/collect-data). Event API: `umami.track(name, properties)`; also available custom payload. event data tables list rows up to 500 characters and an object up to 50 properties. [Functions and types](https://docs.umami.is/docs/tracker-functions). The name of the event is limited to 50 characters. [Events](https://docs.umami.is/docs/track-events).

## Automatic collection and environment

There's native data-umami-event, automatic pageviews, and data-domains/data-before-send settings. Disabling auto-pageview is different from a full auto-track. [The configuration.](https://docs.umami.is/docs/tracker-configuration). Our conclusion: do not leave the native event tag on the action that is sent by our adapter; domains and permission to send are specified explicitly.

## Implemented adapter

API and examples: [ADAPTERS.md](../ADAPTERS.md)getClient/name/filter/transform settings; the first adapter takes flat primitive data, saves boolean, and checks the name/line/number limits of properties. An unavailable client rejects the current shipment without a hidden queue; the next call can get a ready-made SDK.

Transmit the finished client and map events; do not transfer the ma-x.im and contact-click domains from the pilot. Several independent website clients through one window.umami are not confirmed by the selected pages: do not declare this possibility until the SDK test. npm client in the first set is not selected.

The function documentation doesn't give us a reason to promise Promise-confirm server reception. Readiness/result type check on the fixed version of the script; the base adapter doesn't have to wait indefinitely for SDK. Locally mock and domain exclusion, prior to sending the actual filter.

Acceptance: name/properties, limits, no native-double, late/failed client, dataLayer isolation, then event in the test panel. [report](../SITE_PILOT.md).
