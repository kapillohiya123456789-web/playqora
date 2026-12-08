import { RenderMode, ServerRoute } from '@angular/ssr';
import { MOCK_SURVEYS } from './core/mock-data';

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
  },
];
