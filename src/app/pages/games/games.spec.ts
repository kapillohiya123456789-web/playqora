import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Games } from './games';
import { PlayerService } from '../../core/player.service';
import { MOCK_GAMES } from '../../core/mock-data';

describe('Games', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Games],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should filter games by search text', () => {
    const fixture = TestBed.createComponent(Games);
    const component = fixture.componentInstance;
    const total = component.filteredGames().length;

    component.search.set('neon');
    expect(component.filteredGames().length).toBeLessThan(total);
    expect(component.filteredGames()[0].title).toBe('Neon Racer');
  });

  it('should sort by name by default and by plays on this device when asked', () => {
    const fixture = TestBed.createComponent(Games);
    const component = fixture.componentInstance;
    const titles = component.filteredGames().map((g) => g.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b)));

    const played = MOCK_GAMES[MOCK_GAMES.length - 1];
    TestBed.inject(PlayerService).playGame(played);
    component.sortBy.set('played');
    expect(component.filteredGames()[0].id).toBe(played.id);
  });

  it('should show no ratings or online counts on the cards', async () => {
    const fixture = TestBed.createComponent(Games);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.rating')).toBeNull();
    expect(el.textContent).not.toMatch(/players? online/i);
  });

  it('should filter games by category', () => {
    const fixture = TestBed.createComponent(Games);
    const component = fixture.componentInstance;

    component.selectCategory('Racing');
    expect(component.filteredGames().every((g) => g.category === 'Racing')).toBe(true);
  });
});
