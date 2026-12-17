# GTM and dataLayer: the route to the tags

Retrieved: October 24, 2026 Status: createGtmReceiver implemented separately from generic dataLayer and queued in Node/jsdom/browser; real container and tag not yet confirmed. [API adapter](../ADAPTERS.md).

## Connection and event

The application installs an GTM container and stores the existing dataLayer. One push must contain event and associated parameters: `dataLayer.push({ event: name, ...properties })`. GTM sequentially processes messages; Custom Event trigger and variables associate data with tags. [Official data layer](https://developers.google.com/tag-platform/tag-manager/datalayer).

## Mapping, accounts and readiness

Existing createDataLayerReceiver without transform sends a neutral object with name, an uncompleted GTM event with event. GTM requires an explicit conversion, such as `event => ({ ...event.properties, event: event.name })`, where the service name cannot be overlaid by the user field.

The queue name and window can be configured; the agreed name must use the container as well. The message before downloading GTM can stay in the queue; a successful push does not confirm the execution of the tag. [Source](https://developers.google.com/tag-platform/tag-manager/datalayer). Do not consider two containers as independent addressing without checking their triggers.

## Adapter rules and verification

Our conclusion: one business action must have one chosen path to a specific goal; native click-trigger GTM and our Custom Event can create duplicates. Consent container is customized by its owner, filter applications manage our route. [consent processing and queues](https://developers.google.com/tag-platform/tag-manager/datalayer).

Acceptance: Save push/queue, check layer name, payload, malformed-layer failure, and two receivers; then Tag Assistant → tag → service test project. Universal SDK limits and queue warranties do not apply. Local automatic checks use mock, without downloading GTM.
