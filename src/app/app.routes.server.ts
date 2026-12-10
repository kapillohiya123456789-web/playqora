import { RenderMode, ServerRoute } from '@angular/ssr';
import { MOCK_SURVEYS } from './core/mock-data';

/**
 * Content Security Policy in REPORT-ONLY mode (nothing is blocked, the browser
 * only logs what would be). Prerendered pages get it from netlify.toml; this copy
 * is for pages the server renders at request time (the 404 page). Both copies
 * must be identical: `npm run csp:check` verifies that and the inline-script hashes.
 */
export const CSP_REPORT_ONLY =
  "default-src 'self'; script-src 'self' 'sha256-VM2mZqyEQZoLzoTrp5EigFvzQ0+f1wSeBuoOn95WHCg=' 'sha256-8sGKvDKC8crv9OBcqEMvqrNDWlm1/80h7NJpJzqOnLI=' 'sha256-OV/l7JOaCNwErTJeHnGmUPQXMbbI2DFtp1xGJbOPQik=' 'unsafe-hashes' 'sha256-MhtPZXr7+LpJUY5qtMutB+qWfQtMaPccfe7QXtCcEYc='; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";

/**
 * Headers for pages rendered on the server at request time. On Netlify the
 * `[[headers]]` block in netlify.toml only applies to the prerendered static
 * files; responses from the SSR function (the 404 page and unknown survey ids)
 * get their headers from here instead. The four security headers must stay
 * identical to netlify.toml (`npm run csp:check` verifies that too).
 */
export const SERVER_RENDERED_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy-Report-Only': CSP_REPORT_ONLY,
};

/** The fixed pages, built once as static HTML at build time. */
const STATIC_PAGES = ['', 'games', 'surveys', 'redeem', 'rewards', 'leaderboard', 'profile', 'about', 'contact', 'privacy', 'terms'];

export const serverRoutes: ServerRoute[] = [
  // Survey pages have an id in the address, so list the ids to prerender.
  // An id that is not in the list is rendered on the server at request time
  // (the survey page then shows "survey not found" and sets HTTP 404 itself).
  {
    path: 'surveys/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => MOCK_SURVEYS.map((survey) => ({ id: survey.id })),
    headers: SERVER_RENDERED_HEADERS,
  },
  ...STATIC_PAGES.map((path) => ({ path, renderMode: RenderMode.Prerender as const })),
  // Any other address is rendered on the server as the "Page not found" page with HTTP 404.
  {
    path: '**',
    renderMode: RenderMode.Server,
    status: 404,
    headers: SERVER_RENDERED_HEADERS,
  },
];
