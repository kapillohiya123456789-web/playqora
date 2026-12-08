import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Profile } from './profile';
import { PlayerService } from '../../core/player.service';
import { DemoStorage } from '../../core/demo-storage.service';
import { MOCK_CURRENT_PLAYER, MOCK_GAMES } from '../../core/mock-data';

describe('Profile', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should show the player name and level', async () => {
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('NovaStrike');
    expect(text).toContain('Level 5');
  });

  it('should ask for confirmation before resetting demo data, then restore the sample values', async () => {
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const playerService = TestBed.inject(PlayerService);
    TestBed.inject(DemoStorage).restoreAll();

    playerService.playGame(MOCK_GAMES[0]);
    TestBed.tick();
    expect(playerService.player().coins).not.toBe(MOCK_CURRENT_PLAYER.coins);

    const button = (fixture.nativeElement as HTMLElement).querySelector('.demo-reset button') as HTMLButtonElement;
    expect(button.textContent).toContain('Reset demo data');

    // Cancelling the confirmation changes nothing.
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    button.click();
    expect(playerService.player().coins).not.toBe(MOCK_CURRENT_PLAYER.coins);

    // Confirming resets the demo data.
    confirmSpy.mockReturnValue(true);
    button.click();
    expect(playerService.player()).toEqual(MOCK_CURRENT_PLAYER);
  });
});
