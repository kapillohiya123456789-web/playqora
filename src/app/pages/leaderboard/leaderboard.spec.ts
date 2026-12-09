import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Leaderboard } from './leaderboard';
import { PlayerService } from '../../core/player.service';
import { MOCK_GAMES } from '../../core/mock-data';

describe('Leaderboard', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Leaderboard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => localStorage.clear());

  it('should show an honest empty state and no players when nothing has happened', async () => {
    const fixture = TestBed.createComponent(Leaderboard);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';

    expect(text).toContain('No players yet');
    expect(text).toContain('Be the first to join');
    expect(text).toContain('No games played on this device yet');
    expect(el.querySelector('table')).toBeNull();
    expect(el.querySelector('.podium')).toBeNull();
    expect(fixture.componentInstance.rows()).toEqual([]);
  });

  it('should list only this device\'s own game activity, most played first', async () => {
    const fixture = TestBed.createComponent(Leaderboard);
    const playerService = TestBed.inject(PlayerService);

    playerService.playGame(MOCK_GAMES[1]);
    playerService.playGame(MOCK_GAMES[0]);
    playerService.playGame(MOCK_GAMES[1]);
    await fixture.whenStable();

    const rows = fixture.componentInstance.rows();
    expect(rows.length).toBe(2);
    expect(rows[0].title).toBe(MOCK_GAMES[1].title);
    expect(rows[0].plays).toBe(2);
    expect(rows[0].coinsEarned).toBe(MOCK_GAMES[1].coinsPerPlay * 2);
    expect(rows[1].plays).toBe(1);

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(el.textContent).toContain('Your activity on this device');
  });
});
