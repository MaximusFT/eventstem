# Next.js pilot on ma-x.im

Date: October 4, 2026 Integration performed locally in a separate `ma-x.im-v3` project with Next.js 15, React 19 and static export. No website and package was published.

## Connection.

The site installs the assembled package from tarball in its `vendor` folder, without depending on the absolute path to the library's source code. `AnalyticsTracker` is a small client component in general layout: runs one instance after mount, removes listeners at unmount. Pages and cards remain server components; markup falls into static HTML.

`capture: true` is used: this allows you to read the context before React deletes the link when you close the menu. The pilot detected a loss of clicks on desktop-dropdown and the mobile menu in the surfacing phase. For the new parameter, added context saving checks, stopPropagation, re-start and listener cleaning.

Two receivers: `window.dataLayer` and the existing SDK Umami via the `umami.track(name, data)` site adapter. `page_path` adds integration at the time of the event; the library does not retrieve URL automatically. SDK is saved for contacts - `contact-click` name, the previous native tags of these links are removed to protect against duplicates. The remaining native tags and automatic pageviews are saved.

SDK and the adapter are limited to ma-x.im/www.ma-x.im domains: local browsing writes only in dataLayer. Late SDK is up to three seconds for sending; error/timeout does not interfere with the second receiver and UI, no re-sending. Contract verifiable at [tracker functions](https://docs.umami.is/docs/tracker-functions) and [tracker configuration](https://docs.umami.is/docs/tracker-configuration).

## Vocabulary and context

| Event. | contextuality | Source |
| --- | --- | --- |
| navigation_selected | section, placement, destination | Header: desktop/mobile |
| playbooks_toggled / menu_toggled | section, placement, state | Menu buttons; state – requested open/close |
| cv_download_requested | section, placement | CV link; event does not confirm download |
| contact_selected | section, placement, method | Contact Section and Group primary/secondary |
| article_selected | section, post_id, post_title, placement | Card root and cover/title/read-more links |
| tag_selected | section, post_id, post_title, placement, tag | Tag link inside the card |

The article card stores the identifier and the title once, three links inherit them. Contact stores section once, two groups specify placement; seven links add only the action name and method. No additional analytical props for the buttons was required. This is a description of the pilot structure, not measuring the savings against the previous implementation.

Activation of buttons through Enter/Space causes normal click and counts once.

## Verification

In the site, perform `npm exec -- next build` (static export itself; without running the optimizer of the finished images). Then in the library repository, perform `npm run test:site`. Eleven scripts check the interactions of the site and SDK contract: local exclusion, two receivers, late SDK after navigation, SDK-rejection, no contacts duplicates, and script-error.

The tests run on a ready-made `out` folder, preventing external network requests: test visits are not sent to real analytics. For another export location, install `SITE_PILOT_DIR`. The regular `check:all` remains independent of the second project.

The result: all eleven scripts went to Edge; Next.js exported 316 pages. The types and ESLint of the modified components passed. The library had previously passed 46 Node/jsdom scripts, 13 browser demo scripts, and checked the clean installation of the ESM/CommonJS/NodeNext package; when adding an adapter, its runtime did not change.

For the manual inspect, open a local site with `?track-debug=1`, then call `window.siteTracker.inspect(element)` in DevTools. The inspect itself does not send anything. Events are available in `window.dataLayer`; without the debug option, the instance is not exported to window.

## What's left?

Once the site is published, check for events and parameters in the real Umami dashboard. Local tests with the SDK dummy confirm adapter calls, but not server reception. Prior to publishing the library, separately decide on the final name/register and how to update the local tarball site.
