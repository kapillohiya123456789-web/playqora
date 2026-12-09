import { Routes } from '@angular/router';

/**
 * Each route lazy-loads its page. This means the code for a page is only
 * downloaded when the user actually visits it, which keeps the site fast.
 * `title` sets the browser tab title for each page, and `data.description` is the
 * page's own <meta name="description"> text (see core/seo.service.ts).
 */
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    title: 'Playqora | Play. Earn. Level up.',
    data: { description: 'Playqora is a gaming and rewards platform in public pre-launch demo. Try sample games and surveys, collect demo coins and preview redeeming. No real payouts.' },
  },
  {
    path: 'games',
    loadComponent: () => import('./pages/games/games').then((m) => m.Games),
    title: 'Games | Playqora',
    data: { description: 'Browse the Playqora demo game catalog: sample game cards to filter and search. Playing runs a short simulation that adds demo coins with no cash value.' },
  },
  {
    path: 'redeem',
    loadComponent: () => import('./pages/redeem/redeem').then((m) => m.Redeem),
    title: 'Redeem preview | Playqora',
    data: { description: 'A concept preview of how Playqora demo points could one day be redeemed via Paytm or UPI. No payment method is connected and real payouts are not available.' },
  },
  // The old Rewards address still works: it opens the Redeem page.
  { path: 'rewards', redirectTo: 'redeem' },
  {
    path: 'leaderboard',
    loadComponent: () => import('./pages/leaderboard/leaderboard').then((m) => m.Leaderboard),
    title: 'Leaderboard | Playqora',
    data: { description: 'The Playqora leaderboard shows only your own demo activity on this device. There are no registered players yet, so nothing is ranked and nothing is simulated.' },
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile').then((m) => m.Profile),
    title: 'My Profile | Playqora',
    data: { description: 'Your Playqora device profile: optional nickname and avatar, demo coins, XP, level and achievements, all saved only in your own browser. Not an account.' },
  },
  {
    path: 'surveys',
    loadComponent: () => import('./pages/surveys/surveys').then((m) => m.Surveys),
    title: 'Surveys | Playqora',
    data: { description: 'Sample player surveys that show how the Playqora survey flow will work. Answers are not saved anywhere and no coins or rewards are given for completing them.' },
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
    data: { description: 'Who operates Playqora, what the public pre-launch demo is today and what is planned. Zero registered users, zero real payouts, no licensed third-party games yet.' },
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact').then((m) => m.Contact),
    title: 'Contact | Playqora',
    data: { description: 'How to contact the Playqora operator by email for partnerships, privacy requests, grievances, bugs and feedback. Messages in English or Hindi are welcome.' },
  },
  {
    path: 'privacy',
    loadComponent: () => import('./pages/privacy/privacy').then((m) => m.Privacy),
    title: 'Privacy Policy | Playqora',
    data: { description: 'Playqora Privacy Policy: no accounts, no cookies, no analytics. Demo progress stays in your browser. How hosting logs and emails are handled under Indian law.' },
  },
  {
    path: 'terms',
    loadComponent: () => import('./pages/terms/terms').then((m) => m.Terms),
    title: 'Terms & Conditions | Playqora',
    data: { description: 'Playqora Terms and Conditions for the demo preview: demo coins have no cash value, real payouts are not available, for users aged 18 and over, under Indian law.' },
  },
  // Any unknown address shows the "Page not found" page (HTTP 404 on the server).
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
    title: 'Page not found | Playqora',
    data: { description: 'This address does not exist on Playqora.' },
  },
];
