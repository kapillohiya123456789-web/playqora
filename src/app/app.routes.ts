import { Routes } from '@angular/router';

/**
 * Each route lazy-loads its page. This means the code for a page is only
 * downloaded when the user actually visits it, which keeps the site fast.
 * `title` sets the browser tab title for each page.
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    title: 'Playqora | Play. Earn. Level up.',
  },
  {
    path: 'games',
    loadComponent: () => import('./pages/games/games').then((m) => m.Games),
    title: 'Games | Playqora',
  },
  {
    path: 'redeem',
    loadComponent: () => import('./pages/redeem/redeem').then((m) => m.Redeem),
    title: 'Redeem | Playqora',
  },
  // The old Rewards address still works: it opens the Redeem page.
  { path: 'rewards', redirectTo: 'redeem' },
  {
    path: 'leaderboard',
    loadComponent: () => import('./pages/leaderboard/leaderboard').then((m) => m.Leaderboard),
    title: 'Leaderboard | Playqora',
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile').then((m) => m.Profile),
    title: 'My Profile | Playqora',
  },
  {
    path: 'surveys',
    loadComponent: () => import('./pages/surveys/surveys').then((m) => m.Surveys),
    title: 'Surveys | Playqora',
  },
  {
    path: 'surveys/:id',
    loadComponent: () => import('./pages/survey-detail/survey-detail').then((m) => m.SurveyDetail),
    title: 'Survey | Playqora',
  },
  // Any unknown address goes back to the home page.
  { path: '**', redirectTo: '' },
];
