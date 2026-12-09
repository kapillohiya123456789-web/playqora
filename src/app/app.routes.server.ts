import { RenderMode, ServerRoute } from '@angular/ssr';
import { MOCK_SURVEYS } from './core/mock-data';

/**
 * Content Security Policy in REPORT-ONLY mode (nothing is blocked, the browser
 * only logs what would be). Prerendered pages get it from netlify.toml; this copy
 * is for pages the server renders at request time (the 404 page). Both copies
 * must be identical: `npm run csp:check` verifies that and the inline-script hashes.
 */
export const CSP_REPORT_ONLY =
  "default-src 'self'; script-src 'self' 'sha256-VM2mZqyEQZoLzoTrp5EigFvzQ0+f1wSeBuoOn95WHCg=' 'sha256-8sGKvDKC8crv9OBcqEMvqrNDWlm1/80h7NJpJzqOnLI=' 'sha256-OV/l7JOaCNwErTJeHnGmUPQXMbbI2DFtp1xGJbOPQik=' 'sha256-WAFInstuijDmkdZL9gTCFeDmZQw9HbGd+IA1OUdNqjo=' 'unsafe-hashes' 'sha256-MhtPZXr7+LpJUY5qtMutB+qWfQtMaPccfe7QXtCcEYc='; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";

/** The fixed pages, built once as static HTML at build time. */
const STATIC_PAGES = ['', 'games', 'surveys', 'redeem', 'rewards', 'leaderboard', 'profile'];

export const serverRoutes: ServerRoute[] = [
  // Survey pages have an id in the address, so list the ids to prerender.
  {
    path: 'surveys/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => MOCK_SURVEYS.map((survey) => ({ id: survey.id })),
  },
  ...STATIC_PAGES.map((path) => ({ path, renderMode: RenderMode.Prerender as const })),
  // Any other address is rendered on the server as the "Page not found" page with HTTP 404.
  {
    path: '**',
    renderMode: RenderMode.Server,
    status: 404,
    headers: { 'Content-Security-Policy-Report-Only': CSP_REPORT_ONLY },
  },
];
