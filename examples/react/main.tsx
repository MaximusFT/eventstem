import { StrictMode, useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { TrackEvent } from '../../src/index.js';
import { ProductCard } from './ProductCard.js';

function Demo() {
  const [events, setEvents] = useState<TrackEvent[]>([]);
  const [showFooter, setShowFooter] = useState(false);
  const receive = useCallback((event: TrackEvent) => setEvents((previous) => [...previous, event]), []);
  return <>
    <p><a href="/neutral.html">Plain HTML demo</a></p>
    <h1>React: DOM context without button props</h1>
    <p>This example runs in StrictMode. Running the effect again does not duplicate listeners.</p>
    <label><input id="show-footer" type="checkbox" checked={showFooter} onChange={(event) => setShowFooter(event.target.checked)} /> Add a button dynamically</label>
    <ProductCard product={{ id: 'SKU-React', name: 'City sneakers', price: 129.9, available: true }} showFooter={showFooter} onEvent={receive} />
    <h2>Collected events</h2>
    <pre id="react-events">{JSON.stringify(events, null, 2)}</pre>
  </>;
}

const root = document.getElementById('react-root');
if (root) createRoot(root).render(<StrictMode><Demo /></StrictMode>);
