import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Shown for any address that does not match a page.
 * The HTTP 404 status for it is set by the "**" entry in app.routes.server.ts.
 */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  templateUrl: './not-found.html',
  styleUrl: './not-found.css',
})
export class NotFound {}
