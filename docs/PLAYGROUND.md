# Playground

This example runs EventStem 0.4.0 locally. Select **Inspect without sending** to see where each field comes from, which boundary applies and which receivers would handle the event. Then select **Add to favorites** to compare the two callback payloads.

Try an invalid price. Validation blocks the outer event. The nested root supplies its own product ID and price and excludes the outer availability field. **Disable tracking in this card** only affects the outer card. To disable the nested action, place the off attribute inside its [boundary](CONTRACT.md).

<ClientOnly><AnalyticsPlayground /></ClientOnly>

The callbacks run locally without analytics SDKs. DOM references appear as IDs or tag names for inspection only. Leaving the page removes the listeners. For standalone examples see [browser setup](CONNECTIONS.md).
