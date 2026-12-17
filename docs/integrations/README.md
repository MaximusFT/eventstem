# Catalogue of Integrations and Research Results

Date: October 24, 2026: The domain is the custom events browsers. Eight official routes were investigated; the actual SDK and panels were not launched in this task; numerical limits are given only where confirmed; unverified questions are listed in the cards.

callback/dataLayer and individual createGa4Receiver/createGtmReceiver/createUmamiReceiver are available in the library. Their local SDK contracts are verified; the rest of the services remain research. Real SDK/panels are not confirmed by this version. [API and connecting the first set](../ADAPTERS.md). These cards do not replace the installation instructions of the SDK itself.

## Matrix

| Route. | Shape of the event | Several objectives | Significant difference | Status in our library |
| --- | --- | --- | --- | --- |
| [GA4 directly directly](ga4.md) | event name + params | Explicit send_to | Own names/limits and configuration of Google tag | Implemented; mock - Contract vetted |
| [GTM/dataLayer](gtm.md) | Object with event and variables | Defined by container/tags | Push does not mean the execution of a tag | Separate GTM and compatible generic dataLayer |
| [Umami](umami.md) | Name + data | Universal Named Clients Not Confirmed | Native tags can duplicate callback | Implemented; mock - Contract vetted |
| [Plausible](plausible.md) | Name + props wrapper | The new script doesn’t support multiple dashboardss at once. | snippet changes the integration recipe | Researched, not implemented |
| [PostHog](posthog.md) | capture with event properties | Named instances with reservations SDK | Autocapture and the result without a total Promise | Researched, not implemented |
| [Mixpanel](mixpanel.md) | track with event properties | Named instances | Callback/options, not universal Promise | Researched, not implemented |
| [Amplitude](amplitude.md) | track with event properties | Separate instance per project | Wrapper.promise and Result | Researched, not implemented |
| [Matomo](matomo.md) | category/action/name/value | Separate Tracker or duplicate addTracker | Mandatory Comparison and Custom Dimensions | Researched, not implemented |

The actual lines of the matrix are based on references inside the cards, and the priorities below are our design decision based on the results of the comparison.

## The first set is ready for implementation locally

1. **Save callback as a universal expansion point.** Users can connect SDK without changing core.
2. **Select dataLayer/GTM and straight GA4 as different paths.** Keep the built-in dataLayer compatible; don't switch it default payload to GTM silently. For a specific GA4 target, don't include two paths of the same action.
3. **Create Umami as a standalone adapter for the transferred client.**Use pilot experience but remove its domain and contact-click business mapping from the universal implementation.

The first set is implemented in stage 5 without downloaders and SDK dependencies. Real delivery and SDK versions need to be confirmed on the pilot before release. The next small adapter to consider Plausible after fixing the script generation; PostHog/Mixpanel/Amplitude after the SDK client policy and send results. Matomo requires a separate category/action/dimensions solution.

## The general contract that adapters need

- One DOM traversal and neutral event; each receiver has its own name, filter, and transformation. Do not copy the woodworker into SDK modules.
- Transfer a ready-made client/function or explicitly selected queue. The application owns init, project ID, identity, region, pageviews/autocapture and consents. Creating a receiver does not load SDK and does not include these capabilities.
- Separate the receiver's name and the destination's identifier: Two receivers around the same global feature do not prove account isolation.
- Agree on the priority of service parameters over properties and the policy of unsupported values: diagnosis/deflection or explicit mapping.
- Normalize the SDK result inside the adapter to void/`Promise<void>`. Don't return the wrapper/boolean SDK as a delivery confirmation. For the callback/Result path, separately describe the errors and the waiting limit.
- Basic proposed policy: client must be provided; lack of available client is a diagnosable error.Download waiting is allowed only as an explicit limited adapter policy; SDK queues are not duplicated by core queue.
- SDK opt-out and filter apps are different levels. Our route filter doesn't stop pageviews/autocapture/other SDK event sources.

Specifically, the generic dataLayer can accept the push before the container is loaded; that's its specific semantics, not the universal expectation of the SDK.

## What to check before each adapter is ready

1. Fake SDK: Arguments, Types, mapping, A Set Purpose, and No Global Change
2. Two receivers: one click → one call, error / disabling one does not interfere with the other.
3. Lifecycle: Inaccessible client, agreed readiness policy, repeated start, cleanup.
4. Doubles: native tags, autocapture, tag-manager trigger, direct SDK route and multiple SDK accounts.
5. The real SDK on the fixed version: first the result/request, then the event and properties in the testbar. Mock test does not confirm server reception.

Template for new services: [TEMPLATE.md](TEMPLATE.md). Access to the panels and the publication of the library are not required for the current study. For Matomo, Plausible and grocery SDK, the card questions remain, which are closed when selecting the appropriate next set.
