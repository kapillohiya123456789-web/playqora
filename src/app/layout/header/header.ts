import { Component, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PlayerService } from '../../core/player.service';
import { CoinIcon } from '../../shared/coin-icon/coin-icon';

/** Top navigation bar shown on every page. */
@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, DecimalPipe, CoinIcon],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  private readonly playerService = inject(PlayerService);

  /** The logged-in player (used for the coin pill). */
  readonly player = this.playerService.player;

  /** Whether the mobile menu is open. */
  readonly menuOpen = signal(false);

  readonly links = [
    { path: '/', label: 'Home' },
    { path: '/games', label: 'Games' },
    { path: '/surveys', label: 'Surveys' },
    { path: '/redeem', label: 'Redeem' },
    { path: '/leaderboard', label: 'Leaderboard' },
    { path: '/profile', label: 'Profile' },
  ];

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
