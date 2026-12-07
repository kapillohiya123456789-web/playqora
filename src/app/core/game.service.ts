import { Injectable, computed, signal } from '@angular/core';
import { Game, GameCategory } from './models';
import { MOCK_GAMES } from './mock-data';

/**
 * Holds the list of games.
 * `providedIn: 'root'` means there is exactly one copy of this service
 * shared by the whole app.
 */
@Injectable({ providedIn: 'root' })
export class GameService {
  /** All games, stored in a signal so the UI updates automatically. */
  readonly games = signal<Game[]>(MOCK_GAMES);

  /** Only the games marked as featured (shown on the home page). */
  readonly featuredGames = computed(() => this.games().filter((g) => g.featured));

  /** A list of unique categories, used for the filter buttons. */
  readonly categories = computed<GameCategory[]>(() => {
    const unique = new Set(this.games().map((g) => g.category));
    return [...unique].sort();
  });

  /** Total number of players online across all games. */
  readonly totalPlayersOnline = computed(() =>
    this.games().reduce((sum, g) => sum + g.playersOnline, 0),
  );

  /** Find one game by its id. */
  getById(id: string): Game | undefined {
    return this.games().find((g) => g.id === id);
  }
}
