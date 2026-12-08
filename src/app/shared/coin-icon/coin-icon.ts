import { Component } from '@angular/core';

/**
 * The coin symbol used everywhere coins are shown. It is 1em square, sits on
 * the text baseline and takes the current text colour, so it can be dropped
 * into any label or badge.
 */
@Component({
  selector: 'app-coin-icon',
  template: `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.25"/><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
  styles: `
    :host { display: inline-block; width: 1em; height: 1em; vertical-align: -0.12em; flex-shrink: 0; }
    svg { display: block; width: 100%; height: 100%; }
  `,
  host: { 'aria-hidden': 'true' },
})
export class CoinIcon {}
