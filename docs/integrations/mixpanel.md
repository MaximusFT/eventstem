# Mixpanel

Retrieved: October 24, 2026 Status: explored; adapter not implemented.

## Connection and event

There's snippet and the mixpanel-browser package; project token, regional host and opt_out_tracking belong to the application configuration. Autocapture can be turned on/off; it doesn't have to repeat our action. [Browser SDK](https://docs.mixpanel.com/docs/tracking-methods/sdks/javascript).

Call: `client.track(name, properties)`. Init supports the instance name; track returns the object/boolean and accepts the callback/options instead of the universal Promise. Returned payload means initiated/queued shipment. [API manufacturer](https://github.com/mixpanel/mixpanel-js/blob/master/doc/readme.io/javascript-full-api-reference.md).

## Proposed adapter

Get a ready-made client for a specific project; only transfer event properties; don't register DOM context as super properties constants; don't change identity. async-send will require explicit policies for callback, errors/timeout, and batching if we wait for the result. These details are checked on the fixed version before implementation.

## Limitations and verification

Numerical limits and reserved names are not declared vetted by this review. Automatic measurements, SDK disablement, and regional endpoint need to be configured separately from our filter. [SDK](https://docs.mixpanel.com/docs/tracking-methods/sdks/javascript).

Acceptance: exact args, two named clients, failure/false, callback path, no native/autocapture duplicates and property leaks between events. Locally use mock, real delivery check in a separate project and its panel, not by the presence of window.mixpanel.
