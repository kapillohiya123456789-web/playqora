import { Component, input, output } from '@angular/core';
import { Game } from '../../core/models';
import { CoinIcon } from '../coin-icon/coin-icon';

/**
 * A reusable card that shows one game.
 * - `game` is an input: the parent passes the game object in.
 * - `titleLevel` is an input: which heading level the title uses, so the page's
 *   heading outline stays in order (h2 directly under a page h1, h3 under an h2 section title).
 * - `play` is an output: the card tells the parent when "Play" is clicked.
 */
@Component({
  selector: 'app-game-card',
  imports: [CoinIcon],
  templateUrl: './game-card.html',
  styleUrl: './game-card.css',
})
export class GameCard {
  readonly game = input.required<Game>();
  readonly titleLevel = input<2 | 3>(3);
  readonly play = output<Game>();
}
