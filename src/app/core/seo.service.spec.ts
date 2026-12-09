import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { MOCK_SURVEYS } from './mock-data';
import { SeoService } from './seo.service';
import { SITE_DESCRIPTION, SITE_URL } from './site-info';

const head = () => document.head;
const description = () => head().querySelector('meta[name="description"]')?.getAttribute('content');
const canonical = () => head().querySelector('link[rel="canonical"]')?.getAttribute('href');
const ogUrl = () => head().querySelector('meta[property="og:url"]')?.getAttribute('content');
const robots = () => head().querySelector('meta[name="robots"]')?.getAttribute('content');

describe('SeoService', () => {
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    localStorage.clear();
    head().querySelectorAll('meta[name="description"], meta[name="robots"], meta[property="og:url"], link[rel="canonical"]').forEach((el) => el.remove());
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    TestBed.inject(SeoService);
    harness = await RouterTestingHarness.create();
  });

  it('gives the home page its route description and a canonical address with a trailing slash', async () => {
    await harness.navigateByUrl('/');
    const homeDescription = routes.find((r) => r.path === '')?.data?.['description'];
    expect(homeDescription).toBeTruthy();
    expect(description()).toBe(homeDescription);
    expect(canonical()).toBe(`${SITE_URL}/`);
    expect(ogUrl()).toBe(`${SITE_URL}/`);
    expect(robots()).toBeUndefined();
  });

  it('gives every fixed page its own description and canonical address', async () => {
    const seen = new Set<string>();
    for (const path of ['/games', '/surveys', '/redeem', '/leaderboard', '/profile', '/about', '/contact', '/privacy', '/terms']) {
      await harness.navigateByUrl(path);
      const text = description() ?? '';
      expect(text.length, path).toBeGreaterThan(40);
      expect(text, path).not.toBe(SITE_DESCRIPTION);
      expect(seen.has(text), `${path} reuses another page's description`).toBe(false);
      seen.add(text);
      expect(canonical(), path).toBe(`${SITE_URL}${path}/`);
      expect(ogUrl(), path).toBe(`${SITE_URL}${path}/`);
    }
  });

  it('describes each survey page by its survey and ignores query strings in the canonical address', async () => {
    const survey = MOCK_SURVEYS[0];
    await harness.navigateByUrl(`/surveys/${survey.id}?utm=test`);
    expect(description()).toContain(survey.title);
    expect(description()).toContain('no coins are given');
    expect(canonical()).toBe(`${SITE_URL}/surveys/${survey.id}/`);
  });

  it('uses the Redeem address as canonical for the old /rewards link', async () => {
    await harness.navigateByUrl('/rewards');
    expect(canonical()).toBe(`${SITE_URL}/redeem/`);
  });

  it('marks unknown pages and unknown surveys as noindex without a canonical address', async () => {
    await harness.navigateByUrl('/games');
    expect(canonical()).toBeDefined();
    await harness.navigateByUrl('/this-page-does-not-exist');
    expect(robots()).toBe('noindex');
    expect(canonical()).toBeUndefined();
    expect(ogUrl()).toBeUndefined();

    await harness.navigateByUrl('/surveys/no-such-survey');
    expect(robots()).toBe('noindex');
    expect(canonical()).toBeUndefined();

    // Back on a real page the tags return.
    await harness.navigateByUrl('/about');
    expect(robots()).toBeUndefined();
    expect(canonical()).toBe(`${SITE_URL}/about/`);
  });
});
