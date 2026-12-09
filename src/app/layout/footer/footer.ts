import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONTACT_EMAIL, OPERATOR_CITY, OPERATOR_NAME } from '../../core/site-info';

/** Site footer shown on every page. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly year = new Date().getFullYear();
  readonly operator = OPERATOR_NAME;
  readonly city = OPERATOR_CITY;
  readonly email = CONTACT_EMAIL;
}
