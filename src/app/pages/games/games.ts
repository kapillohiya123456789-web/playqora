import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GameService } from '../../core/game.service';
import { PlayerService } from '../../core/player.service';
import { Game, GameCategory } from '../../core/models';
import { GameCard } from '../../shared/game-card/game-card';

type SortOption = 'popular' | 'rating' | 'coins';

/** Game catalog with search, category filter and sorting. */
@Component({
  selector: 'app-games',
  imports: [FormsModule, GameCard],
  templateUrl: './games.html',
  styleUrl: './games.css',
})
export class Games {
  private readonly gameService = inject(GameService);
  private readonly playerService = inject(PlayerService);

  readonly categories = this.gameService.categories;

  // ---- Filter state (signals) ----
  readonly search = signal('');
  readonly selectedCategory = signal<GameCategory | 'All'>('All');
  readonly sortBy = signal<SortOption>('popular');

  /**
   * The list shown on screen. It is recalculated automatically
   * whenever the search text, category or sort order changes.
   */
  readonly filteredGames = computed(() => {
    const text = this.search().trim().toLowerCase();
    const category = this.selectedCategory();
    const sort = this.sortBy();

    let list = this.gameService.games().filter((g) => {
      const matchesText =
        text === '' ||
        g.title.toLowerCase().includes(text) ||
        g.description.toLowerCase().includes(text);
      const matchesCategory = category === 'All' || g.category === category;
      return matchesText && matchesCategory;
    });

    list = [...list].sort((a, b) => {
      if (sort === 'rating') return b.rating - a.rating;
      if (sort === 'coins') return b.coinsPerPlay - a.coinsPerPlay;
      return b.playersOnline - a.playersOnline; // popular
    });

    return list;
  });

  selectCategory(category: GameCategory | 'All'): void {
    this.selectedCategory.set(category);
  }

  clearFilters(): void {
    this.search.set('');
    this.selectedCategory.set('All');
    this.sortBy.set('popular');
  }

  onPlay(game: Game): void {
    this.playerService.playGame(game);
  }
}
