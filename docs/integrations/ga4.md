# GA4: Direct call to Google tag

Retrieved: October 24, 2026 Status: createGa4Receiver implemented, validated with a backup gtag; real SDK/panel not yet confirmed.

## SDK and event

The application connects Google tag snippet and configures destination. Call: `gtag('event', name, params)`. Config/set sets wider parameters, event can block them. send_to is specified for targeted delivery; without it, default is a configured target group. [API](https://developers.google.com/tag-platform/gtagjs/reference), [routement](https://developers.google.com/tag-platform/gtagjs/routing).

## Limitations and duplicates

For a standard GA4, the event name is up to 40 characters and 25 event-parameters; the 360 constraints are different. These are not the neutral core limitations. [Limits](https://support.google.com/analytics/answer/9267744).

The Google tag supports consent commands. The automatic page_view can be disabled via send_page_view, which is decided by the owner of the SDK. [API](https://developers.google.com/tag-platform/gtagjs/reference). Conclusion for our integration: do not send the same action simultaneously directly and through GA4-tag GTM.

## Implemented adapter

API and examples: [ADAPTERS.md](../ADAPTERS.md)measurementId and getClient are mandatory; name/filter/transform/maxParameters is available. send_to is protected by the destination setting. Boolean is converted to strings only within this adapter; the entire GA4/ecommerce payload is not fully validated.

Get ready-made gtag and explicit destination; name/properties translate to event/params. Service send_to should have a certain priority over the user field of the same name. Do not call config or load the script when creating the receiver.

Snippet puts commands in dataLayer; event_callback signifies the completion of the processing of the event command rather than appearing in the report. [Callback](https://developers.google.com/tag-platform/gtagjs/reference/parameters). Our policy is that no customer is a diagnosable error, no latent expectation and retries. Locally use mock/separate test project.

Acceptance: exact args and send_to, mapping/limits, no second GA4 route, failure of one of the two receivers. After the SDK test confirm the event in the panel; ecommerce rules and user reports investigate separately before supporting them.
