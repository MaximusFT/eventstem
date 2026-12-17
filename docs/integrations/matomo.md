# Matomo

Retrieved: October 24, 2026 Status: explored; adapter not implemented.

## SDK and the form of the event

The confirmed path is matomo.js with _paq or a separate Tracker. Call: `client.trackEvent(category, action, name, value)`, where the last two arguments are optional, value is numerical. GetTracker creates an instance, getAsyncTracker gets configured. [API](https://developer.matomo.org/guides/tracking-javascript).

Category/action is not in a neutral contract: the adapter needs an explicit mapping. The rest of the properties can be compared to the configured Custom Dimensions, ID of which is created in advance. Per-action dimension - data is preferable to constant setCustomDimension for the context of a single action. [Integration](https://developer.matomo.org/guides/tracking-javascript-guide).

## Routes and takes

AddTracker duplicates the data of the additional target; it is not automatic isolation of the receiver. [Several trackerss](https://developer.matomo.org/guides/tracking-javascript-guide). There are requireConsent and link tracking. [API](https://developer.matomo.org/guides/tracking-javascript). Our conclusion is to transmit a specific Tracker and not turn on link tracking in parallel with the same action.

## Open questions and verification

The official npm path, numerical limits, and exact signal to complete the shipment have not yet been fixed; these are checked before implementation. For the base adapter, do not promise an Promise or flush SDK. Filter applications complement, rather than replace, the SDK consent.

Acceptance: category/action/name/value, mandatory mapping, per-action dimensions leak-free, specific tracker, no second addTracker route. Locally mock, then test siteId/panel. mapping's complexity makes the Matomo the next set, but its model is already incorporated into the architecture.
