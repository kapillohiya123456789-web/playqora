import { TestBed } from '@angular/core/testing';
import { CoinIcon } from './coin-icon';

describe('CoinIcon', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CoinIcon] }).compileComponents();
  });

  it('should render a decorative SVG coin', async () => {
    const fixture = TestBed.createComponent(CoinIcon);
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelector('svg')).not.toBeNull();
    expect(host.getAttribute('aria-hidden')).toBe('true');
  });
});
