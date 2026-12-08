import { Component, input, output } from '@angular/core';
import { Game } from '../../core/models';
import { CoinIcon } from '../coin-icon/coin-icon';

/**
 * A reusable card that shows one game.
 * - `game` is an input: the parent passes the game object in.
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
  readonly play = output<Game>();
}
