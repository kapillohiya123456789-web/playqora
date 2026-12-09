import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_EMAIL, OPERATOR_CITY, OPERATOR_NAME, PAGES_UPDATED } from '../../core/site-info';
import { MOCK_GAMES, MOCK_SURVEYS } from '../../core/mock-data';

/** Who runs Playqora, what it is today, and what is planned. Facts only. */
@Component({
  selector: 'app-about',
  imports: [RouterLink],
  templateUrl: './about.html',
  styleUrl: '../../shared/info-page.css',
})
export class About {
  readonly operator = OPERATOR_NAME;
  readonly city = OPERATOR_CITY;
  readonly email = CONTACT_EMAIL;
  readonly updated = PAGES_UPDATED;
  /** Counted from the data so the page can never show a stale number. */
  readonly sampleGameCount = MOCK_GAMES.length;
  readonly sampleSurveyCount = MOCK_SURVEYS.length;
}
