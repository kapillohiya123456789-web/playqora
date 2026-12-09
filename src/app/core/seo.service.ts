import { DOCUMENT, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { SITE_DESCRIPTION, SITE_URL } from './site-info';
import { SurveyService } from './survey.service';

/**
 * Keeps the per-page search and link-preview tags in the <head> up to date:
 *
 *   <meta name="description">   the page's own summary (from the route's `data.description`)
 *   <link rel="canonical">      the one official address of the page
 *   <meta property="og:url">    the same address, for link previews
 *   <meta name="robots">        "noindex" on the 404 page only
 *
 * It runs after every navigation, on the server (so the prerendered HTML already
 * contains the right tags) and in the browser. The canonical address always has
 * a trailing slash, which is how Netlify serves the prerendered pages and how
 * public/sitemap.xml lists them.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly router = inject(Router);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly surveyService = inject(SurveyService);

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.update());
  }

  /** The address the canonical tag points to for a router URL: SITE_URL + path with a trailing slash. */
  static canonicalUrl(routerUrl: string): string {
    const path = routerUrl.split(/[?#]/)[0];
    return SITE_URL + (path.endsWith('/') ? path : `${path}/`);
  }

  private update(): void {
    const route = this.deepestRoute(this.router.routerState.snapshot.root);
    const isNotFound = route.routeConfig?.path === '**';
    const survey = route.paramMap.has('id') ? this.surveyService.getById(route.paramMap.get('id') ?? '') : undefined;
    const missingSurvey = route.paramMap.has('id') && !survey;

    const description = survey
      ? `${survey.title}: a sample survey on Playqora with ${survey.questions.length} questions, about ${survey.minutes} min. Answers are not saved and no coins are given.`
      : ((route.data['description'] as string | undefined) ?? SITE_DESCRIPTION);
    this.meta.updateTag({ name: 'description', content: description });

    if (isNotFound || missingSurvey) {
      // Pages that do not exist must not be indexed and have no canonical address.
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      this.canonicalLink()?.remove();
      this.meta.removeTag("property='og:url'");
      return;
    }

    const url = SeoService.canonicalUrl(this.router.url);
    this.meta.removeTag("name='robots'");
    this.meta.updateTag({ property: 'og:url', content: url }, "property='og:url'");
    let link = this.canonicalLink();
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private canonicalLink(): HTMLLinkElement | null {
    return this.document.head.querySelector('link[rel="canonical"]');
  }

  private deepestRoute(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
    while (route.firstChild) route = route.firstChild;
    return route;
  }
}
