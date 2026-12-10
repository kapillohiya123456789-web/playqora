# Playqora

**Play games, complete surveys and earn demo coins.** Playqora is a gaming and rewards web app built with Angular 21, server-side rendering and prerendering, deployed on Netlify.

**Live demo:** https://playqora.netlify.app

> Playqora is a personal project in public demo preview. All games, surveys, coins, leaderboard entries and rewards are sample data. There are no real payouts.

## Features

- **Home**: overview of games, surveys and how coins are earned
- **Games**: sample games that award demo coins
- **Surveys**: survey list and survey detail pages
- **Redeem**: preview of how coins could be redeemed (the old `/rewards` address redirects here)
- **Leaderboard** and **My Profile**: the player's coins and activity, saved in the browser on the same device
- **About, Contact, Privacy Policy and Terms**
- A proper **404 "Page not found"** page for unknown addresses

## Tech stack

| Area | Used in this project |
|---|---|
| Framework | Angular 21, standalone components, TypeScript |
| Routing | Lazy-loaded routes (`loadComponent`), with a page title and meta description for each route |
| Rendering | Angular SSR (`@angular/ssr`), every page prerendered, client hydration with event replay |
| State | Angular signals in services (`player`, `game`, `demo-storage`), dependency injection with `inject()` |
| Storage | `localStorage`, so demo data stays on the user's own device |
| SEO | SEO service for titles and meta tags, plus `robots.txt` and `sitemap.xml` |
| Security | Content Security Policy, with a script that checks the build (`npm run csp:check`) |
| Testing | Vitest unit tests for storage, persistence, SEO and the app shell |
| Deployment | Netlify (`netlify.toml`): Node 22 build, redirects and caching headers |

## Project structure

```
src/app/
  core/      services (player, game, survey, reward, redeem, notification, SEO, demo storage) and models
  layout/    header and footer
  pages/     home, games, surveys, survey-detail, redeem, leaderboard, profile, about, contact, privacy, terms, not-found
  shared/    reusable components (game card, coin icon)
public/      robots.txt and sitemap.xml
scripts/     csp-check.mjs
```

## Run locally

Requires Node.js 20.19+ or 22.12+.

```bash
npm install
npm start            # development server at http://localhost:4200
npm test             # unit tests (Vitest)
npm run build        # production build with prerendering, followed by the CSP check
```

## Deployment

Netlify builds with `npm run build` and publishes `dist/playqora/browser` from the `master` branch (`netlify.toml`):

- Every known page is prerendered to static HTML. Netlify serves these files from its CDN with the security headers listed in `netlify.toml`.
- Netlify also deploys the Angular SSR server as a Netlify function (via the `@netlify/angular-runtime` build plugin). It only handles addresses that have no prerendered file: unknown pages, which return the "Page not found" page with HTTP 404, and survey ids that are not in the sample data. The headers for these responses are set in `src/app/app.routes.server.ts` (`SERVER_RENDERED_HEADERS`), because Netlify's static headers do not apply to function responses. `npm run csp:check` verifies that both copies of the security headers and of the Content Security Policy stay identical.
- The function has no database, no API routes and no secrets. Its invocations count towards the Netlify free plan's monthly allowance, but normal browsing only touches static files.

## Author

**Kapil Kumar**, Full Stack Developer (Angular + ASP.NET Core), Gurugram, India
[LinkedIn](https://www.linkedin.com/in/kapil-kumar-7b464b346/)
