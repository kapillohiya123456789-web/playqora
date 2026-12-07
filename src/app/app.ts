import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Footer } from './layout/footer/footer';
import { NotificationService } from './core/notification.service';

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
}
