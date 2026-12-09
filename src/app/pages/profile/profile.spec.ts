import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Profile } from './profile';
import { PlayerService } from '../../core/player.service';
import { DemoStorage } from '../../core/demo-storage.service';
import { DEFAULT_PLAYER, MOCK_GAMES } from '../../core/mock-data';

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

  it('should start as a Guest device profile at level 1 with zero everything', async () => {
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';
    expect(el.querySelector('.player-card h2')?.textContent).toContain('Guest');
    expect(text).toContain('Level 1');
    expect(text).toContain('not an account');
    expect(text).toContain('No games played on this device yet');
    expect(el.querySelector('.wallet-value')?.textContent?.trim()).toMatch(/\b0$/);
    expect(el.querySelectorAll('.tx').length).toBe(0);
    expect(el.querySelector('.history .empty-state')).toBeTruthy();
    expect(el.querySelectorAll('.achievement.done').length).toBe(0);
  });

  it('should save a nickname and avatar on this device and reject an invalid nickname', async () => {
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const component = fixture.componentInstance;
    const playerService = TestBed.inject(PlayerService);

    component.startEditing();
    expect(component.editing()).toBe(true);
    component.draftNickname.set('  Tester  ');
    component.draftAvatar.set('🦊');
    component.saveProfile();
    expect(component.editing()).toBe(false);
    expect(playerService.player().nickname).toBe('Tester');
    expect(playerService.player().avatar).toBe('🦊');
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.player-card h2')?.textContent).toContain('Tester');

    // Too long: nothing changes and the editor stays open.
    component.startEditing();
    component.draftNickname.set('x'.repeat(21));
    component.saveProfile();
    expect(component.editing()).toBe(true);
    expect(playerService.player().nickname).toBe('Tester');

    // An avatar outside the list is refused too.
    expect(playerService.setProfile('Tester', '💩')).toBe(false);
  });

  it('should ask for confirmation before resetting demo data, then start again from zero', async () => {
    const fixture = TestBed.createComponent(Profile);
    await fixture.whenStable();
    const playerService = TestBed.inject(PlayerService);
    TestBed.inject(DemoStorage).restoreAll();

    playerService.playGame(MOCK_GAMES[0]);
    playerService.setProfile('Tester', '🦊');
    TestBed.tick();
    expect(playerService.player().coins).toBe(MOCK_GAMES[0].coinsPerPlay);

    const button = (fixture.nativeElement as HTMLElement).querySelector('.demo-reset button') as HTMLButtonElement;
    expect(button.textContent).toContain('Reset demo data');

    // Cancelling the confirmation changes nothing.
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    button.click();
    expect(playerService.player().coins).toBe(MOCK_GAMES[0].coinsPerPlay);

    // Confirming resets the demo data, nickname included.
    confirmSpy.mockReturnValue(true);
    button.click();
    expect(playerService.player()).toEqual(DEFAULT_PLAYER);
    expect(playerService.activity()).toEqual([]);
  });
});
