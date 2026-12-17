# PostHog

Retrieved: October 24, 2026 Status: explored; adapter not implemented.

## Connection and event

There's snippet and posthog-js package, initialization with project token/api_host. Named clients are created by the third argument init; documentation warns that multi-instance isn't the main script. There's opt_out_capturing and automatic collection settings. [Browser setup](https://posthog.com/docs/libraries/js).

Calling the client of choice: `client.capture(name, properties)`. The current reference indicates CaptureResult or undefined; it's not Promise confirmation. [Capture API](https://posthog.com/docs/references/posthog-js).

## Proposed adapter

Transmit an already initialized named client and limit mapping event to properties. Don't use register for properties of one event: that's another state level. [Event usage](https://posthog.com/docs/libraries/js/usage). The numerical limits of event payload in this review are not confirmed – check before implementation, do not borrow from GA4.

## Doubles and receptions

Our rule: the application explicitly selects autocapture/pageviews and SDK opt-out; multiple named clients do not have to automatically assemble one click each. SDK features and defaults depend on the chosen configuration, so the adapter does not initialize them itself. [Settings and several copies](https://posthog.com/docs/libraries/js).

Local tests are mock; then a separate project. Check capture args, named client, non-Promise result, no repeats and single receiver failure. Readiness, SDK buffer and confirmation path in the panel fix on the version chosen for implementation. Our filter does not replace the management of the full SDK.
