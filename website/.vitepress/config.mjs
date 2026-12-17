import { defineConfig } from 'vitepress';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const base = process.env.DOCS_BASE ?? '/';
if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base)) throw new Error('DOCS_BASE must be / or /path/to/site/');
const output = process.env.DOCS_OUTPUT ?? 'dist';
if (!['dist', 'dist-subpath'].includes(output)) throw new Error('DOCS_OUTPUT must be dist or dist-subpath');
const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
const page = (text, file) => ({ text, link: `/docs/${file}` });
export default defineConfig({
  srcDir: 'content',
  outDir: resolve(fileURLToPath(new URL('.', import.meta.url)), output),
  base,
  lang: 'en-US',
  title: 'EventStem',
  description: 'Collect DOM context once and send events to independent analytics receivers.',
  cleanUrls: false,
  head: [['meta', { name: 'robots', content: 'noindex' }]],
  themeConfig: {
    siteTitle: `EventStem · ${version}`,
    nav: [page('Get started', 'getting-started'), page('API', 'API'), page('Playground', 'PLAYGROUND')],
    sidebar: [
      { text: 'Getting started', items: [page('Overview', 'index'), page('First event', 'getting-started'), page('Script, ESM and npm', 'CONNECTIONS'), page('Angular', 'ANGULAR')] },
      { text: 'Event model', items: [page('Contract and inheritance', 'CONTRACT'), page('Configure multiple services', 'CONFIGURATION'), page('API', 'API'), page('Playground and inspection', 'PLAYGROUND')] },
      { text: 'Analytics services', items: [page('Catalog and status', 'integrations/README'), page('Connect adapters', 'ADAPTERS'), ...['ga4', 'gtm', 'umami', 'plausible', 'posthog', 'mixpanel', 'amplitude', 'matomo'].map(name => page(name === 'ga4' ? 'Google Analytics 4' : name === 'gtm' ? 'Google Tag Manager' : name === 'posthog' ? 'PostHog' : name[0].toUpperCase() + name.slice(1), `integrations/${name}`))] },
      { text: 'Development', collapsed: true, items: [page('Architecture', 'ARCHITECTURE'), page('Performance', 'PERFORMANCE'), page('Website pilot', 'SITE_PILOT'), page('Migration', 'MIGRATION'), page('Legacy', 'LEGACY'), page('Releases', 'RELEASE'), page('Build the docs', 'WEBSITE'), page('Documentation plan', 'DOCUMENTATION_PLAN')] },
    ],
    search: { provider: 'local', options: { locales: { root: { translations: { button: { buttonText: 'Search', buttonAriaLabel: 'Search documentation' }, modal: { noResultsText: 'No results found', resetButtonTitle: 'Clear search', footer: { selectText: 'select', navigateText: 'navigate', closeText: 'close' } } } } } } },
    outline: { level: [2, 3], label: 'On this page' },
    docFooter: { prev: 'Previous', next: 'Next' },
    sidebarMenuLabel: 'Sections', returnToTopLabel: 'Back to top', darkModeSwitchLabel: 'Theme',
    footer: { message: `API candidate ${version} · Package pending publication. SDK contracts tested locally. Live delivery still needs verification.` },
  },
});
