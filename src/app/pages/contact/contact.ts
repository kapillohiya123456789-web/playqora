import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_EMAIL, OPERATOR_CITY, OPERATOR_NAME, PAGES_UPDATED } from '../../core/site-info';

/** How to reach the operator. Email only: there is no contact form and no phone line. */
@Component({
  selector: 'app-contact',
  imports: [RouterLink],
  templateUrl: './contact.html',
  styleUrl: '../../shared/info-page.css',
})
export class Contact {
  readonly operator = OPERATOR_NAME;
  readonly city = OPERATOR_CITY;
  readonly email = CONTACT_EMAIL;
  readonly updated = PAGES_UPDATED;
}
