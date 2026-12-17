# Size and cost of context collection

Playback in the library repository: `npm ci`, install the Playwright browser (`npx playwright install chromium` on Linux; installed Edge on Windows), then `npm run measure`. To update the saved image: `npm run measure -- --write`.

The script reassembles the package, counts bytes and gzip level 9 without the source maps, and opens the finished IIFE in the headless browser. `trackElement()` calls include action/boundary search, field collection, schema, and preparing a shipment from `receivers: []`. SDK, network, click handler, listeners, and rendering are not included in the measurement. This is the cost of a full collection call, not an isolated timer of a single traversal function.

Two trees: 12 and 256 of the button ancestors; price = 0 on root, placement repeats every four levels. For each: 200 warm-up calls, 25 series of 200 calls. Median and p95 refer to the average time series, not the distribution of individual clicks. CI time budget is not set: machine load and browser affect the result.

[Save JSON](benchmarks/browser.json) It contains real sizes, SHA-256 builds, all series, browser/Node version, OS, CPU and launch time. Builds are not minimized; gzip is an estimate of file compression, not the size of all page queries. Compare remeasurements under the same conditions. The metrics of one local computer are not a guarantee for user devices.

Picture October 24, 2026, Windows x64, Node 20.19.5, Edge 155, Intel i7-11850H:

| File. | Bytes | Gzip, bytes |
| --- | ---: | ---: |
| index.js (ESM, including legacy) | 54 246 | 12 990 |
| index.cjs (including legacy) | 54 551 | 13 063 |
| track-events.global.js (neutral API) | 39 323 | 9 502 |

| Ancestors of the button | Medium-Series Median, MS/Call | p95 medium series, MS/call |
| ---: | ---: | ---: |
| 12 | 0,0205 | 0,0265 |
| 256 | 0,1625 | 0,2345 |
