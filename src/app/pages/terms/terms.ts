import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_EMAIL, OPERATOR_CITY, OPERATOR_NAME, PAGES_UPDATED, SITE_URL } from '../../core/site-info';

/**
 * Terms & Conditions for the demo preview. Plain statements of what the site is
 * and is not: no cash value, no payouts, no accounts. Needs review by an Indian lawyer
 * before third-party games, advertising or real rewards are introduced.
 */
@Component({
  selector: 'app-terms',
  imports: [RouterLink],
  templateUrl: './terms.html',
  styleUrl: '../../shared/info-page.css',
})
export class Terms {
  readonly operator = OPERATOR_NAME;
  readonly city = OPERATOR_CITY;
  readonly email = CONTACT_EMAIL;
  readonly siteUrl = SITE_URL;
  readonly updated = PAGES_UPDATED;
}
