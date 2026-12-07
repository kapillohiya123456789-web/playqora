import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Site footer shown on every page. */
@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly year = new Date().getFullYear();
}
