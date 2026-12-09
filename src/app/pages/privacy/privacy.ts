import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_EMAIL, OPERATOR_CITY, OPERATOR_NAME, PAGES_UPDATED, SITE_URL } from '../../core/site-info';
import { DEMO_STORAGE_PREFIX } from '../../core/demo-storage.service';

/**
 * Privacy Policy. Written to describe what the site actually does today:
 * no accounts, no personal data collected, demo progress in the visitor's own browser.
 * It must be updated before third-party games, advertising or real rewards are added.
 */
@Component({
  selector: 'app-privacy',
  imports: [RouterLink],
  templateUrl: './privacy.html',
  styleUrl: '../../shared/info-page.css',
})
export class Privacy {
  readonly operator = OPERATOR_NAME;
  readonly city = OPERATOR_CITY;
  readonly email = CONTACT_EMAIL;
  readonly siteUrl = SITE_URL;
  readonly updated = PAGES_UPDATED;
  readonly storagePrefix = DEMO_STORAGE_PREFIX;
}
