# Amplitude Browser SDK 2

Verified: October 24, 2026 Status: explored; adapter not implemented. Do not mix the API Browser SDK 2 with previous generations.

## SDK , event and instances

There's script loader and the @amplitude/analytics-browser package. Init specifies API key; createInstance creates individual clients with their own settings. Event: `client.track(name, properties)`. SDK supports autocapture and setOptOut. [Browser SDK 2](https://amplitude.com/docs/sdks/analytics/browser/browser-sdk-2).

## Output and proposed adapter

SDK methods return wrapper with . promise: expect track itself is not enough. Track.promise returns Result with code/message, flush.promise - the completion of upload work, not the result of a single event. [Callback and Promise](https://amplitude.com/docs/sdks/analytics/browser/browser-sdk-2#callback).

Our conclusion is that asynchronous send should expect . promise and interpret Result ; you can't count any fulfilled Promise as successful delivery. Pass the already finished instance , don't change the user/device identity and don't turn on autocapture when creating the receiver.

## Unconfirmed and acceptance

Numerical limits and reserved property rules are checked separately before implementation. Readiness wait through the coordinated integration of init, not through the global core timer. Local tests - mock wrapper and Result; the application additionally manages opt-out and automatic measurements. [SDK lifecycle](https://amplitude.com/docs/sdks/analytics/browser/browser-sdk-2).

Check props, independent instances, erroneous Result/rejection, expectation. promise and flush, no duplicates; then query and event in the test project. This is a candidate for validating the async contract, not a reason to change the neutral event format.
