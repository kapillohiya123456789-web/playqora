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
    title: 'Redeem preview | Playqora',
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
  // Information pages: who runs the site, how to reach them, and the legal texts.
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about').then((m) => m.About),
    title: 'About | Playqora',
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact),
    title: 'Contact | Playqora',
  },
  {
    path: 'privacy',
    loadComponent: () => import('./pages/privacy/privacy').then((m) => m.Privacy),
    title: 'Privacy Policy | Playqora',
  },
  {
    path: 'terms',
    loadComponent: () => import('./pages/terms/terms').then((m) => m.Terms),
    title: 'Terms & Conditions | Playqora',
  },
  // Any unknown address shows the "Page not found" page (HTTP 404 on the server).
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
    title: 'Page not found | Playqora',
  },
];
