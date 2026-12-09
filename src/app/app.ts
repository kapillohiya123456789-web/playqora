import { ApplicationRef, Component, afterNextRender, inject } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { NotificationService } from './core/notification.service';
import { DemoStorage } from './core/demo-storage.service';
import { SeoService } from './core/seo.service';

/**
 * Root component. It draws the page "shell":
 * header on top, the current page in the middle, footer at the bottom,
 * and a small toast message when something happens (e.g. coins earned).
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly notifications = inject(NotificationService);

  constructor() {
    // When a link scrolls to a section (e.g. /#how-it-works), leave room for the
    // sticky 68px header so the section heading is not hidden under it.
    inject(ViewportScroller).setOffset([0, 68]);

    // Keep the per-page description, canonical address and og:url tags current.
    inject(SeoService);

    // Bring back the visitor's saved demo progress. This runs in the browser only,
    // after the first render and once the app is stable (first page loaded and
    // hydrated), so the restored values never clash with the prerendered HTML.
    const appRef = inject(ApplicationRef);
    const storage = inject(DemoStorage);
    afterNextRender(() => {
      appRef.whenStable().then(() => storage.restoreAll());
    });
  }
}
