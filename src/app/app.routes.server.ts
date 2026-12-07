import { RenderMode, ServerRoute } from '@angular/ssr';
import { MOCK_SURVEYS } from './core/mock-data';

export const serverRoutes: ServerRoute[] = [
  // Survey pages have an id in the address, so list the ids to prerender.
  {
    path: 'surveys/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => MOCK_SURVEYS.map((survey) => ({ id: survey.id })),
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
