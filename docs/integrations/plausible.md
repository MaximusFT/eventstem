# Plausible

Retrieved: October 24, 2026 Status: explored; adapter not implemented.

## Connection and event

Use the current snippet of a specific site from the dashboard.The new script is different from the old extension-based recipes; sending to multiple dashboardss at the same time for it is removed. [Transition to a new script](https://plausible.io/docs/script-update-guide).

Challenge: `plausible(name, { props: properties })`. [Parameters of the event](https://plausible.io/docs/custom-props/for-custom-events). Supported scalar custom props, up to 30 properties; objects/arrays are not accepted. [Types and limits](https://plausible.io/docs/custom-props/introduction).

## Doubles, Readiness and Local Work

There are CSS event classes and automatic measurements, and sharing them with us requires eliminating duplicates. [Custom events](https://plausible.io/docs/custom-event-goals). In the current settings, there is autoCapturePageviews, captureOnLocalhost and transformRequest. [The configuration.](https://plausible.io/docs/script-extensions).

## Proposed adapter

Transfer the finished function, generate props without global property registration, promise independent accounts through window.plausible, and avoid limiting the new script to the old recipe, the official npm path, the exact name limits, and the confirmation of the result require separate verification before implementation.

Application policy: filter before sending, mock in tests, local sending turned off; SDK installation and automatic measurement selection is performed by the application.

Acceptance: props wrapper, scalar types, limits, second native path ban; then check the target and parameters of the test site. Because of the script version and addressing, second set, after GA4/Umami.
